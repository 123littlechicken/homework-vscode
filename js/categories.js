// 页面加载完成后执行
window.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('categories-container');
  
  // 1. 显示加载状态
  container.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-gray-500">加载分类中...</p></div>';

  // 2. 从Supabase获取所有分类
  const { data: categories, error } = await supabase
    .from('categories') // 关联分类表
    .select('*')        // 获取所有分类字段
    .order('created_at'); // 按创建时间排序

  // 3. 处理加载错误
  if (error) {
    console.error('分类加载失败：', error);
    container.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-red-500">加载失败，请刷新页面重试</p></div>';
    return;
  }

  // 4. 处理无分类场景
  if (!categories || categories.length === 0) {
    container.innerHTML = '<div class="col-span-full text-center py-12"><p class="text-gray-500">暂无分类，敬请期待～</p></div>';
    return;
  }

  // 5. 渲染分类列表（含查看文章功能）
  container.innerHTML = categories.map(category => `
    <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
      <h2 class="text-xl font-bold mb-2 text-blue-700">${category.name}</h2>
      <p class="text-gray-600 mb-4 min-h-[60px]">${category.description || '暂无分类描述'}</p>
      <!-- 点击跳转到该分类下的文章列表页 -->
      <a 
        href="category-posts.html?category_id=${category.id}" 
        class="text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center"
      >
        查看该分类下的文章 
        <span class="ml-1">→</span>
      </a>
    </div>
  `).join('');
});