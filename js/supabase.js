// 替换为你的 Supabase 项目 URL 和密钥（从步骤二.2 获取）
const SUPABASE_URL = "https://fynsboenwoscgavxhklc.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5bnNib2Vud29zY2dhdnhoa2xjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMzQyMjEsImV4cCI6MjA3ODYxMDIyMX0.ZL7JEMff6l66KciU3v9S6NBL0UpJnCl7fMpyyBvvF_s";

// 初始化 Supabase 客户端
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);