import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AdminView } from './components/AdminView';
import { ComplaintView } from './components/ComplaintView';
import { DashboardView } from './components/DashboardView';
import { FeedbackView } from './components/FeedbackView';
import { Header } from './components/Header';
import { HelplineView } from './components/HelplineView';
import { InstallPromptModal } from './components/InstallPromptModal';
import { RODetailsView } from './components/RODetailsView';
import { TremCardView } from './components/TremCardView';
import {
  getInitialMasterData,
  loadComplaints,
  loadDhcRequests,
  loadFeedbacks,
  loadMasterData,
  loadSavedLang,
  loadSettings,
  nextRequestId,
  saveComplaints,
  saveDhcRequests,
  saveFeedbacks,
  saveLang,
  saveMasterData,
  saveSettings
} from './services/storage';
import {
  fetchAllFromSupabase,
  insertComplaintSupabase,
  insertDhcSupabase,
  insertFeedbackSupabase,
  pushMasterDataSupabase,
  testSupabaseConnection,
  updateComplaintStatusSupabase,
  updateDhcStatusSupabase
} from './services/supabase';
import {
  BeforeInstallPromptEvent,
  clearDeferredInstallPrompt,
  getDeferredInstallPrompt,
  subscribeInstallPrompt
} from './main';
import {
  AppLanguage,
  AppSettings,
  ComplaintRecord,
  DhcRequestRecord,
  FeedbackRecord,
  MasterDataStore,
  ViewId
} from './types';

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

function checkIsIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export const App: React.FC = () => {
  const [lang, setLang] = useState<AppLanguage>(() => loadSavedLang());
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [master, setMaster] = useState<MasterDataStore>(() => loadMasterData());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [complaints, setComplaints] = useState<ComplaintRecord[]>(() => loadComplaints());
  const [dhcRequests, setDhcRequests] = useState<DhcRequestRecord[]>(() => loadDhcRequests());
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>(() => loadFeedbacks());
  const [officerUnlocked, setOfficerUnlocked] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<{
    connected: boolean;
    missingSchema: boolean;
    permissionDenied: boolean;
    errorMessage?: string;
  }>({
    connected: false,
    missingSchema: false,
    permissionDenied: false
  });
  const [toast, setToast] = useState<{ msg: string; err: boolean } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    getDeferredInstallPrompt()
  );
  const [isStandalone, setIsStandalone] = useState<boolean>(() => checkStandalone());
  const [showInstallPopup, setShowInstallPopup] = useState<boolean>(() => {
    if (checkStandalone()) return false;
    try {
      return sessionStorage.getItem('ts_install_dismissed') !== '1';
    } catch {
      return true;
    }
  });

  const showToast = useCallback((msg: string, err = false) => {
    setToast({ msg, err });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    const unsub = subscribeInstallPrompt((evt) => {
      setInstallPrompt(evt);
      if (evt && !checkStandalone()) {
        setShowInstallPopup(true);
      }
    });
    const onInstalled = () => {
      setIsStandalone(true);
      clearDeferredInstallPrompt();
      setShowInstallPopup(false);
      showToast('Transport Sahayak installed on your device!');
    };
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      unsub();
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [showToast]);

  useEffect(() => {
    let cancelled = false;
    const loadCloud = async () => {
      const res = await fetchAllFromSupabase(settings);
      if (cancelled) return;
      setSupabaseStatus({
        connected: res.connected,
        missingSchema: res.missingSchema,
        permissionDenied: res.permissionDenied,
        errorMessage: res.errorMessage
      });
      if (!res.connected) return;
      if (res.complaints) {
        setComplaints(res.complaints);
        saveComplaints(res.complaints);
      }
      if (res.dhcRequests) {
        setDhcRequests(res.dhcRequests);
        saveDhcRequests(res.dhcRequests);
      }
      if (res.feedbacks) {
        setFeedbacks(res.feedbacks);
        saveFeedbacks(res.feedbacks);
      }
      if (res.master) {
        setMaster(res.master);
        saveMasterData(res.master);
      }
    };
    loadCloud();
    return () => {
      cancelled = true;
    };
  }, [settings]);

  const handleLangChange = (next: AppLanguage) => {
    setLang(next);
    saveLang(next);
  };

  const handleNavigate = (v: ViewId) => {
    setActiveView(v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUnlock = (pin: string): boolean => {
    if (pin.trim() === settings.officerPin) {
      setOfficerUnlocked(true);
      showToast('Officer / Admin access granted.');
      return true;
    }
    showToast('Incorrect Officer PIN.', true);
    return false;
  };

  const handleUpdateMaster = (next: MasterDataStore) => {
    setMaster(next);
    saveMasterData(next);
    if (supabaseStatus.connected) {
      void pushMasterDataSupabase(settings, next);
    }
  };

  const handleResetMaster = () => {
    const seed = getInitialMasterData();
    setMaster(seed);
    saveMasterData(seed);
    if (supabaseStatus.connected) {
      void pushMasterDataSupabase(settings, seed);
    }
  };

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleSubmitComplaint = async (
    data: Omit<ComplaintRecord, 'id' | 'reqId' | 'createdAt' | 'status'>
  ): Promise<ComplaintRecord> => {
    const reqId = await nextRequestId('CMP');
    const createdAt = Date.now();
    const record: ComplaintRecord = {
      ...data,
      id: reqId,
      reqId,
      status: 'open',
      createdAt
    };

    const sbRes = await insertComplaintSupabase(settings, record);
    if (sbRes.saved && sbRes.id) {
      record.id = sbRes.id;
    }

    const next = [record, ...complaints];
    setComplaints(next);
    saveComplaints(next);
    return record;
  };

  const handleSaveDhc = async (rec: Omit<DhcRequestRecord, 'id'>) => {
    const full: DhcRequestRecord = { ...rec, id: rec.reqId };
    const sbRes = await insertDhcSupabase(settings, full);
    if (sbRes.saved && sbRes.id) full.id = sbRes.id;
    const next = [full, ...dhcRequests];
    setDhcRequests(next);
    saveDhcRequests(next);
  };

  const handleToggleDhcStatus = async (id: string, nextStatus: 'pending' | 'approved') => {
    const target = dhcRequests.find((d) => d.id === id);
    const updates = {
      status: nextStatus,
      approvedBy: nextStatus === 'approved' ? 'Officer (PIN)' : undefined,
      approvedAt: nextStatus === 'approved' ? Date.now() : undefined
    };
    if (target) {
      await updateDhcStatusSupabase(settings, target.reqId, nextStatus);
    }
    const next = dhcRequests.map((d) => (d.id === id ? { ...d, ...updates } : d));
    setDhcRequests(next);
    saveDhcRequests(next);
    showToast(`Gate clearance marked ${nextStatus}.`);
  };

  const handleUpdateComplaintStatus = async (id: string, status: ComplaintRecord['status']) => {
    const target = complaints.find((c) => c.id === id);
    if (target) {
      await updateComplaintStatusSupabase(settings, target, status);
    }
    const next = complaints.map((c) => (c.id === id ? { ...c, status } : c));
    setComplaints(next);
    saveComplaints(next);
    showToast(`Complaint marked ${status}.`);
  };

  const handleSubmitFeedback = async (f: Omit<FeedbackRecord, 'id' | 'createdAt'>) => {
    const createdAt = Date.now();
    const full: FeedbackRecord = { ...f, id: `FB-${createdAt}`, createdAt };
    const sbRes = await insertFeedbackSupabase(settings, full);
    if (sbRes.saved && sbRes.id) full.id = sbRes.id;
    const next = [full, ...feedbacks];
    setFeedbacks(next);
    saveFeedbacks(next);
  };

  const handleTestSupabase = async (overrideSettings?: AppSettings) => {
    const target = overrideSettings || settings;
    if (overrideSettings) {
      setSettings(overrideSettings);
      saveSettings(overrideSettings);
    }
    const res = await testSupabaseConnection(target);
    setSupabaseStatus({
      connected: res.ok,
      missingSchema: res.missingSchema,
      permissionDenied: res.permissionDenied,
      errorMessage: res.ok ? undefined : res.message
    });
    showToast(res.message, !res.ok);
  };

  const handleSyncMasterToSupabase = async () => {
    const res = await pushMasterDataSupabase(settings, master);
    if (res.saved) {
      showToast('Master Data synced to Supabase!');
    } else {
      showToast(res.error || 'Could not sync Master Data to Supabase.', true);
    }
  };

  const handleInstallClick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        clearDeferredInstallPrompt();
        setShowInstallPopup(false);
        showToast('Installing Transport Sahayak…');
      }
    } else {
      setShowInstallPopup(true);
    }
  };

  const handleDismissInstall = () => {
    setShowInstallPopup(false);
    try {
      sessionStorage.setItem('ts_install_dismissed', '1');
    } catch {
      // ignore
    }
  };

  return (
    <>
      <Header
        depotName={settings.depotName}
        lang={lang}
        onLangChange={handleLangChange}
        activeView={activeView}
        onNavigate={handleNavigate}
        cloudEnabled={settings.supabase.enabled}
        cloudLive={supabaseStatus.connected}
        officerUnlocked={officerUnlocked}
        showInstallBtn={!isStandalone}
        onInstallClick={handleInstallClick}
      />

      <main className="page-shell">
        {activeView === 'dashboard' && (
          <DashboardView lang={lang} onNavigate={handleNavigate} />
        )}

        {activeView === 'complaint' && (
          <ComplaintView
            lang={lang}
            master={master}
            whatsappNumber={settings.whatsappNumber}
            onSubmitComplaint={handleSubmitComplaint}
            showToast={showToast}
          />
        )}

        {activeView === 'ro-details' && <RODetailsView lang={lang} master={master} />}

        {activeView === 'helpline' && (
          <HelplineView
            master={master}
            depotName={settings.depotName}
            whatsappNumber={settings.whatsappNumber}
            onSaveDhc={handleSaveDhc}
            showToast={showToast}
          />
        )}

        {activeView === 'trem-card' && (
          <TremCardView lang={lang} depotOfficers={master.depotOfficers} />
        )}

        {activeView === 'feedback' && (
          <FeedbackView
            lang={lang}
            feedbacks={feedbacks}
            onSubmitFeedback={handleSubmitFeedback}
            showToast={showToast}
          />
        )}

        {activeView === 'admin' && (
          <AdminView
            master={master}
            settings={settings}
            complaints={complaints}
            dhcRequests={dhcRequests}
            feedbacks={feedbacks}
            supabaseStatus={supabaseStatus}
            officerUnlocked={officerUnlocked}
            onUnlock={handleUnlock}
            onUpdateComplaintStatus={handleUpdateComplaintStatus}
            onToggleDhcStatus={handleToggleDhcStatus}
            onUpdateMaster={handleUpdateMaster}
            onResetMaster={handleResetMaster}
            onUpdateSettings={handleUpdateSettings}
            onSyncMasterToSupabase={handleSyncMasterToSupabase}
            onTestSupabase={handleTestSupabase}
            showToast={showToast}
          />
        )}
      </main>

      <InstallPromptModal
        isOpen={showInstallPopup && !isStandalone}
        canNativePrompt={!!installPrompt}
        isIos={checkIsIos()}
        onInstall={handleInstallClick}
        onDismiss={handleDismissInstall}
      />

      {toast && (
        <div className={`toast ${toast.err ? 'err' : ''}`} role="status" aria-live="polite">
          {toast.msg}
        </div>
      )}
    </>
  );
};

export default App;
