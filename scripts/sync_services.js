import { createClient } from '@supabase/supabase-js';
import { SERVICES } from '../src/data/mockData.js';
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

async function syncServices() {
  console.log(`Bắt đầu đồng bộ ${SERVICES.length} dịch vụ mẫu lên Supabase...`);
  
  const mappedServices = SERVICES.map(s => ({
    id: s.id,
    name: s.name,
    description: s.description || '',
    categories: s.categories || {},
    checklist: s.checklist || []
  }));

  const { data, error } = await supabase
    .from('services_catalog')
    .upsert(mappedServices, { onConflict: 'id' });

  if (error) {
    console.error('❌ Lỗi khi đồng bộ danh mục dịch vụ:', error);
  } else {
    console.log('✅ Đã đồng bộ danh mục dịch vụ lên Supabase thành công!');
  }
}

syncServices();
