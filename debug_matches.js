import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://stubrkvzaassoblljmaz.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0dWJya3Z6YWFzc29ibGxqbWF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3MDM4NzAsImV4cCI6MjA4NTI3OTg3MH0.prsxxbhxFBY9vJR5adke1wZNeNDRqCq6D0z8Ck05O2o'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function debug() {
    // 1. Try to login first (RLS might depend on auth.uid())
    console.log('Logging in...')
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: 'semihacar55@gmail.com',
        password: 'Jandarma.'
    })

    if (authError) {
        console.error('Auth Error:', authError.message)
    } else {
        console.log('Auth Success. User ID:', authData.user.id)
    }

    // 2. Fetch matches
    console.log('Fetching matches...')
    const { data: matches, error: matchesError } = await supabase
        .from('matches')
        .select('*')

    if (matchesError) {
        console.error('Fetch Error:', matchesError.message)
    } else {
        console.log('Matches Found:', matches?.length)
        if (matches && matches.length > 0) {
            console.log('Last Match:', matches[matches.length - 1])
        }
    }
}

debug()
