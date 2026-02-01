import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://stubrkvzaassoblljmaz.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0dWJya3Z6YWFzc29ibGxqbWF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3MDM4NzAsImV4cCI6MjA4NTI3OTg3MH0.prsxxbhxFBY9vJR5adke1wZNeNDRqCq6D0z8Ck05O2o'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function test() {
    console.log('Attempting signup for: semihacar55@gmail.com')
    const { data, error } = await supabase.auth.signUp({
        email: 'semihacar55@gmail.com',
        password: 'Jandarma.'
    })

    if (error) {
        console.log('RESULT_ERROR: ' + error.message)
    } else {
        console.log('RESULT_SUCCESS: User ID ' + data.user?.id)
        console.log('Identities count: ' + (data.user?.identities?.length || 0))
    }
}

test()
