/**
 * Diagnostic utilities to help troubleshoot connection issues
 */

export const checkEnvironmentVariables = () => {
  const checks = {
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  };

  console.group('🔍 Environment Variables Check');
  console.log('VITE_SUPABASE_URL:', checks.VITE_SUPABASE_URL ? '✅ Set' : '❌ Missing');
  console.log('VITE_SUPABASE_PUBLISHABLE_KEY:', checks.VITE_SUPABASE_PUBLISHABLE_KEY ? '✅ Set' : '❌ Missing');
  
  if (checks.VITE_SUPABASE_URL) {
    console.log('URL Value:', checks.VITE_SUPABASE_URL);
  }
  
  console.groupEnd();

  return checks;
};

export const testSupabaseConnection = async () => {
  console.group('🔍 Supabase Connection Test');
  
  try {
    const url = import.meta.env.VITE_SUPABASE_URL;
    
    if (!url) {
      console.error('❌ VITE_SUPABASE_URL is not set');
      console.log('💡 Solution: Restart your dev server after creating .env file');
      console.groupEnd();
      return false;
    }

    console.log('Testing connection to:', url);
    
    // Test basic connectivity
    const response = await fetch(`${url}/rest/v1/`, {
      method: 'GET',
      headers: {
        'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '',
      },
    });

    if (response.ok || response.status === 404) {
      console.log('✅ Supabase is reachable');
      console.log('Status:', response.status);
      console.groupEnd();
      return true;
    } else {
      console.error('❌ Supabase returned error:', response.status);
      console.log('Response:', await response.text());
      console.groupEnd();
      return false;
    }
  } catch (error) {
    console.error('❌ Connection failed:', error);
    console.log('💡 Possible causes:');
    console.log('   1. Supabase project is paused (check dashboard)');
    console.log('   2. Network/firewall blocking connection');
    console.log('   3. Invalid Supabase URL');
    console.log('   4. CORS issue');
    console.groupEnd();
    return false;
  }
};

export const runDiagnostics = async () => {
  console.log('🏥 Running Royal Kingdom Chat Diagnostics...\n');
  
  checkEnvironmentVariables();
  await testSupabaseConnection();
  
  console.log('\n✅ Diagnostics complete. Check the logs above for issues.');
};
