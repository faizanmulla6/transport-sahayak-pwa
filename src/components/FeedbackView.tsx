import React, { useState } from 'react';
import { Send, Star } from 'lucide-react';
import { t } from '../data/i18n';
import { AppLanguage, FeedbackRecord } from '../types';

interface FeedbackViewProps {
  lang: AppLanguage;
  feedbacks: FeedbackRecord[];
  onSubmitFeedback: (f: Omit<FeedbackRecord, 'id' | 'createdAt'>) => Promise<void>;
  showToast: (msg: string, err?: boolean) => void;
}

export const FeedbackView: React.FC<FeedbackViewProps> = ({
  lang,
  feedbacks,
  onSubmitFeedback,
  showToast
}) => {
  const [rating, setRating] = useState(5);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [userName, setUserName] = useState('');
  const [userMobile, setUserMobile] = useState('');
  const [officerFeedback, setOfficerFeedback] = useState('');
  const [depotSuggestion, setDepotSuggestion] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      showToast('Please select a star rating.', true);
      return;
    }
    if (!officerFeedback.trim() && !depotSuggestion.trim()) {
      showToast('Please write feedback or a suggestion before submitting.', true);
      return;
    }

    await onSubmitFeedback({
      rating,
      isAnonymous,
      userName: isAnonymous ? 'Anonymous' : userName.trim() || 'Transporter / Driver',
      userMobile: isAnonymous ? '' : userMobile.trim(),
      officerFeedback: officerFeedback.trim(),
      depotSuggestion: depotSuggestion.trim()
    });

    showToast('Thank you! Your Depot feedback has been recorded.');
    setOfficerFeedback('');
    setDepotSuggestion('');
    setUserName('');
    setUserMobile('');
    setRating(5);
  };

  return (
    <div className="split-layout">
      <form className="card" onSubmit={handleSubmit}>
        <h2 className="section-title">{t(lang, 'feedback')}</h2>
        <p className="section-sub">
          Rate Depot Operations, Officer Support, and share suggestions for improvement.
        </p>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            Overall Depot Service Rating
          </label>
          <div style={{ display: 'flex', gap: 6 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                style={{
                  border: '1px solid var(--line)',
                  background: star <= rating ? '#FEF3C7' : 'var(--surface-alt)',
                  borderRadius: 10,
                  padding: '8px 12px',
                  cursor: 'pointer'
                }}
              >
                <Star
                  size={24}
                  fill={star <= rating ? '#F59E0B' : 'none'}
                  color={star <= rating ? '#D97706' : '#94A3B8'}
                />
              </button>
            ))}
          </div>
        </div>

        <div className={`subblock ${!isAnonymous ? 'open' : ''}`}>
          <div className="subblock-head">
            <label>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              {t(lang, 'anonymousToggle')}
            </label>
          </div>
          {!isAnonymous && (
            <div className="field-row cols-2" style={{ marginTop: 12, marginBottom: 0 }}>
              <div className="field">
                <label>Your Name</label>
                <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Optional" />
              </div>
              <div className="field">
                <label>Mobile Number</label>
                <input
                  type="tel"
                  className="mono"
                  value={userMobile}
                  onChange={(e) => setUserMobile(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>
          )}
        </div>

        <div className="field-row">
          <div className="field">
            <label>Officer Support Feedback</label>
            <textarea
              placeholder="Share your experience with Depot / Sales Officers…"
              value={officerFeedback}
              onChange={(e) => setOfficerFeedback(e.target.value)}
            />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Suggestions for Depot Improvement</label>
            <textarea
              placeholder="Suggestions for gantry loading, parking, documentation, safety…"
              value={depotSuggestion}
              onChange={(e) => setDepotSuggestion(e.target.value)}
            />
          </div>
        </div>

        <button type="submit" className="btn-primary">
          <Send size={16} /> {t(lang, 'submitFeedback')}
        </button>
      </form>

      <div className="card">
        <h3 className="section-title" style={{ fontSize: 17 }}>
          Recent Feedback ({feedbacks.length})
        </h3>
        <p className="section-sub">Latest submissions stored in the Depot portal.</p>

        {feedbacks.length === 0 ? (
          <p style={{ color: 'var(--ink-faint)', fontSize: 13 }}>No feedback submitted yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 10, maxHeight: 460, overflowY: 'auto' }}>
            {feedbacks.slice(0, 20).map((f) => (
              <div
                key={f.id}
                style={{
                  padding: 12,
                  borderRadius: 9,
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--line)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 13.5 }}>{f.userName}</strong>
                  <span style={{ color: '#D97706', fontWeight: 700, fontSize: 13 }}>
                    {'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}
                  </span>
                </div>
                {f.officerFeedback && (
                  <p style={{ margin: '6px 0 0', fontSize: 12.5 }}>
                    <strong>Officer:</strong> {f.officerFeedback}
                  </p>
                )}
                {f.depotSuggestion && (
                  <p style={{ margin: '4px 0 0', fontSize: 12.5 }}>
                    <strong>Suggestion:</strong> {f.depotSuggestion}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
