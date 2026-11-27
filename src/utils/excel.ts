import * as XLSX from 'xlsx';
import {
  ComplaintRecord,
  DepotOfficer,
  MasterDataStore,
  RetailOutlet,
  SalesOfficer,
  TankLorry,
  Transporter
} from '../types';

function str(v: unknown): string {
  if (v === undefined || v === null) return '';
  let s = String(v).trim();
  if (s.endsWith('.0') && /^\d+\.0$/.test(s)) {
    s = s.slice(0, -2);
  }
  return s;
}

function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function exportSheetToXlsx(filename: string, sheetName: string, rows: Record<string, unknown>[]): void {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename);
}

export function exportFullMasterWorkbook(master: MasterDataStore, complaints: ComplaintRecord[]): void {
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      master.ros.map((r) => ({
        Customer: r.customerCode,
        'Name 1': r.name,
        'Sales Office Desc': r.salesOffice,
        'Sales Grp': r.salesGroup,
        'Sales Area': r.salesArea,
        'Sales Officer': r.salesOfficer,
        'Name 3': r.address1,
        'Name 4': r.address2,
        City: r.city,
        District: r.district,
        'Post.Code': r.postCode,
        'Mobile no': r.mobile1,
        'Mobile no 2': r.mobile2,
        Email_Id: r.email,
        Latitude: r.lat,
        Longitude: r.lng,
        'RTKM (Two way KM)': r.rtkm
      }))
    ),
    'RO Master'
  );

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      master.salesOfficers.map((s) => ({
        ID: s.id,
        Name: s.name,
        Designation: s.designation,
        'Sales Office': s.salesOffice,
        'Sales Area': s.salesArea,
        'Mobile No': s.mobile,
        Email: s.email
      }))
    ),
    'Sales Officers'
  );

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      master.depotOfficers.map((d) => ({
        ID: d.id,
        Name: d.name,
        Designation: d.designation,
        Depot: d.depot,
        'Contact No': d.phone,
        Email: d.email,
        'Email Role': d.emailRole,
        'Emergency TREM': d.showOnTrem ? 'Yes' : 'No'
      }))
    ),
    'Depot Officers'
  );

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      master.tankLorries.map((t) => ({
        'S.No': t.sNo,
        VC: t.vc,
        'NAME OF TRANSPORTER': t.transporterName,
        'TANK LORRY NO': t.tlNumber,
        'Capacity in KL': t.capacityKl,
        Email: t.email,
        'Transporter no': t.phone,
        Status: t.status
      }))
    ),
    'Tank Lorries'
  );

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      master.transporters.map((tr) => ({
        VC: tr.vc,
        'Transporter Name': tr.name,
        'Contact No': tr.phone,
        Email: tr.email,
        Address: tr.address,
        Status: tr.status
      }))
    ),
    'Transporters'
  );

  if (complaints.length > 0) {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        complaints.map((c) => ({
          'Ref ID': c.reqId,
          Date: new Date(c.createdAt).toLocaleString('en-IN'),
          'TL Number': c.tlNumber,
          Transporter: c.transporterName,
          'RO Code': c.roCode,
          'RO Name': c.roName,
          'Sales Officer': c.salesOfficer,
          Category: c.category,
          Description: c.description,
          Status: c.status
        }))
      ),
      'Complaints'
    );
  }

  XLSX.writeFile(wb, `Transport_Sahayak_Master_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export async function parseExcelFile(file: File): Promise<Record<string, unknown>[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) return [];
  const ws = wb.Sheets[firstSheet];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
}

function pick(row: Record<string, unknown>, keys: string[]): unknown {
  const normalizedMap: Record<string, unknown> = {};
  Object.keys(row).forEach((k) => {
    normalizedMap[k.trim().toLowerCase()] = row[k];
  });
  for (const k of keys) {
    const val = normalizedMap[k.trim().toLowerCase()];
    if (val !== undefined && val !== '') return val;
  }
  return '';
}

export function mapImportedRos(rows: Record<string, unknown>[]): RetailOutlet[] {
  return rows
    .map((r, i) => {
      const code = str(pick(r, ['Customer', 'customerCode', 'Code', 'RO Code']));
      const name = str(pick(r, ['Name 1', 'Name', 'RO Name', 'name']));
      if (!code && !name) return null;
      return {
        id: `RO-${code || i + 1}`,
        customerCode: code || String(i + 1),
        name: name || `RO ${code}`,
        salesOffice: str(pick(r, ['Sales Office Desc', 'salesOffice', 'Sales Office'])),
        salesGroup: str(pick(r, ['Sales Grp', 'salesGroup', 'Sales Group'])),
        salesArea: str(pick(r, ['Sales Area', 'salesArea'])),
        salesOfficer: str(pick(r, ['Sales Officer', 'salesOfficer'])),
        address1: str(pick(r, ['Name 3', 'address1', 'Address 1'])),
        address2: str(pick(r, ['Name 4', 'address2', 'Address 2'])),
        city: str(pick(r, ['City', 'city'])),
        district: str(pick(r, ['District', 'district'])),
        postCode: str(pick(r, ['Post.Code', 'postCode', 'Pin', 'Pincode'])),
        mobile1: str(pick(r, ['Mobile no', 'Mobile no ', 'mobile1', 'Mobile 1', 'Phone'])),
        mobile2: str(pick(r, ['Mobile no 2', 'mobile2', 'Mobile 2'])),
        email: str(pick(r, ['Email_Id', 'Email', 'email'])),
        lat: num(pick(r, ['Latitude', 'lat']), 0),
        lng: num(pick(r, ['Longitude', 'lng']), 0),
        rtkm: num(pick(r, ['RTKM (Two way KM)', 'RTKM', 'rtkm']), 0)
      } satisfies RetailOutlet;
    })
    .filter((x): x is RetailOutlet => x !== null);
}

export function mapImportedTankLorries(rows: Record<string, unknown>[]): TankLorry[] {
  return rows
    .map((r, i) => {
      const tl = str(pick(r, ['TANK LORRY NO', 'tlNumber', 'TL Number', 'Vehicle No'])).toUpperCase().replace(/\s+/g, '');
      if (!tl) return null;
      return {
        id: `TL-${tl}`,
        sNo: num(pick(r, ['S.No', 'sNo', 'SNo']), i + 1),
        vc: str(pick(r, ['VC', 'vc', 'Vendor Code'])),
        transporterName: str(pick(r, ['NAME OF TRANSPORTER', 'NAME OF TRANSPORTER ', 'transporterName', 'Transporter Name'])),
        tlNumber: tl,
        capacityKl: num(pick(r, ['Capacity in KL', 'capacityKl', 'Capacity']), 12),
        email: str(pick(r, ['Email', 'email'])),
        phone: str(pick(r, ['Transporter no', 'phone', 'Contact No', 'Mobile'])),
        status: (str(pick(r, ['Status', 'status'])) as TankLorry['status']) || 'Active'
      } satisfies TankLorry;
    })
    .filter((x): x is TankLorry => x !== null);
}

export function mapImportedSalesOfficers(rows: Record<string, unknown>[]): SalesOfficer[] {
  return rows
    .map((r, i) => {
      const name = str(pick(r, ['Name', 'Sales Officer', 'name']));
      if (!name) return null;
      return {
        id: str(pick(r, ['ID', 'id'])) || `SO-${String(i + 1).padStart(3, '0')}`,
        name,
        designation: str(pick(r, ['Designation', 'designation'])) || 'Sales Officer (Retail)',
        salesOffice: str(pick(r, ['Sales Office', 'Sales Office Desc', 'salesOffice'])),
        salesArea: str(pick(r, ['Sales Area', 'salesArea'])),
        mobile: str(pick(r, ['Mobile No', 'Mobile', 'Phone', 'mobile'])),
        email: str(pick(r, ['Email', 'Email_Id', 'email']))
      } satisfies SalesOfficer;
    })
    .filter((x): x is SalesOfficer => x !== null);
}

export function mapImportedDepotOfficers(rows: Record<string, unknown>[]): DepotOfficer[] {
  return rows
    .map((r, i) => {
      const name = str(pick(r, ['Name', 'name']));
      if (!name) return null;
      const role = str(pick(r, ['Email Role', 'emailRole'])).toLowerCase();
      const emailRole: DepotOfficer['emailRole'] =
        role === 'to' ? 'to' : role === 'none' ? 'none' : 'cc';
      return {
        id: str(pick(r, ['ID', 'id'])) || `DO-${String(i + 1).padStart(3, '0')}`,
        name,
        designation: str(pick(r, ['Designation', 'designation'])) || 'Depot Officer',
        depot: str(pick(r, ['Depot', 'depot'])) || 'Pakni Depot',
        phone: str(pick(r, ['Contact No', 'Phone', 'Mobile', 'phone'])),
        email: str(pick(r, ['Email', 'email'])),
        emailRole,
        showOnTrem: str(pick(r, ['Emergency TREM', 'showOnTrem'])).toLowerCase() !== 'no'
      } satisfies DepotOfficer;
    })
    .filter((x): x is DepotOfficer => x !== null);
}

export function mapImportedTransporters(rows: Record<string, unknown>[]): Transporter[] {
  return rows
    .map((r, i) => {
      const name = str(pick(r, ['Transporter Name', 'NAME OF TRANSPORTER', 'Name', 'name']));
      if (!name) return null;
      const vc = str(pick(r, ['VC', 'vc', 'Vendor Code']));
      return {
        id: `TR-${vc || i + 1}`,
        vc,
        name,
        phone: str(pick(r, ['Contact No', 'Transporter no', 'Phone', 'phone'])),
        email: str(pick(r, ['Email', 'email'])),
        address: str(pick(r, ['Address', 'address'])),
        status: str(pick(r, ['Status', 'status'])) === 'Inactive' ? 'Inactive' : 'Active'
      } satisfies Transporter;
    })
    .filter((x): x is Transporter => x !== null);
}
