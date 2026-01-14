import {createClient} from '@supabase/supabase-js';

const supabaseUrl ="https://ofgbgenqbqpoynmnkydt.supabase.co";
const supabaseAnonkey= "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9mZ2JnZW5xYnFwb3lubW5reWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyOTMzOTksImV4cCI6MjA4Mzg2OTM5OX0.ouRpNyVgXDHSjhzWJpUfaet9EqhoDm_rtdNl69vAh7U";

export const supabase = createClient(supabaseUrl, supabaseAnonkey);