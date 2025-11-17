// 页面加载后执行
window.addEventListener('DOMContentLoaded', async () => {
  // 加载分类列表到下拉框
  await loadCategories();

  // 绑定表单提交事件
  document.getElementById('create-post-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await submitPost();
  });
});

// 加载分类列表（填充下拉框）
async function loadCategories() {
  const { data: categories, error } = await supabase
    .from('categories')
    .select('id, name')
    .order('name');

  if (error) {
    console.error('加载分类失败：', error);
    alert('分类加载失败，请刷新页面');
    return;
  }

  const select = document.getElementById('category_id');
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.name;
    select.appendChild(option);
  });
}

// 提交文章到数据库
async function submitPost() {
  const form = document.getElementById('create-post-form');
  const submitBtn = form.querySelector('button[type="submit"]');

  // 获取表单数据
  const postData = {
    title: form.title.value.trim(),
    slug: form.slug.value.trim().replace(/\s+/g, '-').toLowerCase(), // 格式化slug
    category_id: form.category_id.value,
    cover_image: form.cover_image.value.trim() || null,
    author: form.author.value.trim(),
    content: form.content.value.trim(),
    created_at: new Date().toISOString() // 添加创建时间
  };

  // 表单验证
  if (!postData.title) {
    alert('请输入文章标题');
    return;
  }
  if (!postData.slug) {
    alert('请输入文章标识（slug）');
    return;
  }
  if (!postData.category_id) {
    alert('请选择所属分类');
    return;
  }
  if (!postData.author) {
    alert('请输入作者名称');
    return;
  }
  if (!postData.content) {
    alert('请输入文章内容');
    return;
  }

  // 提交前禁用按钮
  submitBtn.disabled = true;
  submitBtn.textContent = '发布中...';

  // 提交文章到posts表
  const { error } = await supabase
    .from('posts')
    .insert([postData]);

  // 恢复按钮状态
  submitBtn.disabled = false;
  submitBtn.textContent = '发布文章';

  // 处理结果
  if (error) {
    console.error('文章发布失败：', error);
    alert(`发布失败：${error.message}`);
    return;
  }

  // 发布成功，跳转首页
  alert('文章发布成功！');
  window.location.href = 'index.html';
}