window.addEventListener('DOMContentLoaded', async () => {
  const categoryInfoContainer = document.getElementById('category-info');
  const postsContainer = document.getElementById('posts-container');
  
  // 显示加载状态
  postsContainer.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-gray-500">加载文章中...</p></div>';
  categoryInfoContainer.innerHTML = '<div class="text-center py-6"><p class="text-gray-500">加载分类信息中...</p></div>';

  // 获取URL中的分类ID
  const categoryId = new URLSearchParams(window.location.search).get('category_id');
  if (!categoryId) {
    postsContainer.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-red-500">分类ID不存在</p></div>';
    return;
  }

  // 加载分类信息（如分类名称、描述）
  const { data: category, error: categoryError } = await supabase
    .from('categories')
    .select('*')
    .eq('id', categoryId)
    .single();

  if (categoryError) {
    categoryInfoContainer.innerHTML = '<div class="text-center py-6"><p class="text-red-500">分类信息加载失败</p></div>';
    console.error('分类信息加载失败：', categoryError);
  } else {
    categoryInfoContainer.innerHTML = `
      <h1 class="text-3xl font-bold mb-4">${category.name} 分类下的文章</h1>
      <p class="text-gray-600 mb-6">${category.description || '暂无分类描述'}</p>
    `;
  }

  // 加载该分类下的文章
  const { data: posts, error: postsError } = await supabase
    .from('posts')
    .select(`
      *,
      categories (name)
    `)
    .eq('category_id', categoryId) // 按分类ID筛选文章
    .order('created_at', { ascending: false });

  if (postsError) {
    postsContainer.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-red-500">文章加载失败，请刷新重试</p></div>';
    console.error('文章加载失败：', postsError);
    return;
  }

  if (!posts || posts.length === 0) {
    postsContainer.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-gray-500">该分类下暂无文章</p></div>';
    return;
  }

  // 渲染文章列表（与首页逻辑一致）
  postsContainer.innerHTML = posts.map(post => `
    <div class="bg-white rounded-lg shadow p-6 card-hover">
      <img 
        src="${post.cover_image || `https://picsum.photos/600/400?random=${post.id}`}" 
        alt="${post.title}" 
        class="w-full h-48 object-cover rounded mb-4"
      >
      <div class="text-sm text-gray-500 mb-2">
        ${new Date(post.created_at).toLocaleDateString()} · 
        <span class="bg-blue-100 text-primary px-2 py-0.5 rounded text-xs">
          ${post.categories?.name || '未分类'}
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