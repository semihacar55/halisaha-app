const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function debugSave() {
    console.log("Testing profile upsert...");

    // We try to upsert with some dummy data for a non-existent ID just to see if the columns exist
    const testId = '00000000-0000-0000-0000-000000000000';
    const payload = {
        id: testId,
        full_name: 'Debug Test',
        age: 25,
        city: 'Istanbul',
        district: 'Besiktas'
    };

    const { error } = await supabase
        .from('profiles')
        .upsert(payload);

    if (error) {
        console.error("UPSERT ERROR:", JSON.stringify(error, null, 2));
    } else {
        console.log("UPSERT SUCCESS (or ignored due to no real user)");
    }
}

debugSave();
