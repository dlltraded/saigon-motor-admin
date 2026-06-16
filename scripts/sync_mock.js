import { createClient } from '@supabase/supabase-js';
import { INITIAL_RECORDS } from '../src/data/mockData.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or Key in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const mapRecordToDb = (rec) => {
  return {
    record_id: rec.id,
    customer_type: rec.customerType || 'Cá nhân',
    customer_name: rec.customerName,
    phone: rec.phone,
    company_name: rec.companyName,
    tax_code: rec.taxCode,
    vehicle_type: rec.vehicleType,
    vehicle_count: rec.vehicleCount || 1,
    vehicle_info: rec.vehicleInfo || {},
    selected_services: rec.selectedServices || [],
    service_fee: rec.serviceFee || 0,
    state_fee: rec.stateFee || 0,
    paid_amount: rec.paidAmount || 0,
    price_quote: rec.priceQuote || 0,
    checklist: rec.checklist || [],
    documents: rec.documents || [],
    status: rec.status || 'Chờ xử lý',
    risk_level: rec.riskLevel || 'Xanh',
    created_at: new Date(rec.createdAt.split('/').reverse().join('-')).toISOString() || new Date().toISOString()
  };
};

async function syncData() {
  console.log(`Bắt đầu đồng bộ ${INITIAL_RECORDS.length} hồ sơ mẫu lên Supabase...`);
  
  const mappedRecords = INITIAL_RECORDS.map(mapRecordToDb);

  const { data, error } = await supabase
    .from('intake_records')
    .upsert(mappedRecords, { onConflict: 'record_id' });

  if (error) {
    console.error('❌ Lỗi khi đồng bộ dữ liệu:', error);
  } else {
    console.log('✅ Đã đồng bộ dữ liệu mẫu lên Supabase thành công!');
  }
}

syncData();
