// 加载最新文章（关联分类表）
window.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('posts-container');
  container.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-gray-500">加载中...</p></div>';

  // 从Supabase获取文章（关联分类表，获取分类名称）
  const { data: posts, error } = await supabase
    .from('posts') 
    .select(`
      *,
      categories (
        name  
      )
    `)
    .order('created_at', { ascending: false })
    .limit(10);
  
  if (error) {
    container.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-red-500">加载失败，请刷新重试</p></div>';
    console.error('加载文章失败：', error);
    return;
  }

  if (!posts || posts.length === 0) {
    container.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-gray-500">暂无文章，敬请期待～</p></div>';
    return;
  }

  // 渲染文章列表（分类名称从关联的categories字段中获取）
  container.innerHTML = posts.map(post => `
    <div class="bg-white rounded-lg shadow p-6 card-hover">
      <img 
        src="${post.cover_image || `https://picsum.photos/600/400?random=${post.id}`}" 
        alt="${post.title}" 
        class="w-full h-48 object-cover rounded mb-4"
      >
      <div class="text-sm text-gray-500 mb-2">
        ${new Date(post.created_at).toLocaleDateString()} · 
        <span class="bg-blue-100 text-primary px-2 py-0.5 rounded text-xs">
          ${post.categories?.name || '未分类'}  <!-- 显示关联的分类名称，无分类则显示“未分类” -->
        </span>
      </div>
      <h2 class="text-xl font-bold mb-2 hover:text-primary transition-colors">
        <a href="post.html?slug=${post.slug}">${post.title}</a>
      </h2>
      <p class="text-gray-600 mb-4 line-clamp-3">
        ${post.content.length > 150 ? post.content.substring(0, 150) + '...' : post.content}
      </p>
      <div class="flex justify-between items-center">
        <span class="text-sm text-gray-500">作者：${post.author}</span>
        <a href="post.html?slug=${post.slug}" class="text-primary hover:underline">阅读全文 →</a>
      </div>
    </div>
  `).join('');
});