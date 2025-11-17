// 从URL中获取文章唯一标识slug
function getSlugFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('slug');
}

// 加载文章详情主函数
async function loadPost() {
  const slug = getSlugFromUrl();
  const postContainer = document.getElementById('post-container');

  // 若没有slug，直接提示文章不存在
  if (!slug) {
    postContainer.innerHTML = '<div class="text-center py-12"><p class="text-red-500">文章不存在</p></div>';
    return;
  }

  // 显示文章加载状态
  postContainer.innerHTML = '<div class="text-center py-12"><p class="text-gray-500">文章加载中...</p></div>';

  // 从Supabase查询文章详情（关联分类表）
  const { data: post, error: postError } = await supabase
    .from('posts')
    .select(`
      *,
      categories (name)
    `)
    .eq('slug', slug) 
    .single();

  // 处理文章加载错误
  if (postError || !post) {
    console.error('文章加载失败：', postError);
    postContainer.innerHTML = '<div class="text-center py-12"><p class="text-red-500">文章加载失败，请刷新重试</p></div>';
    return;
  }

  // 渲染文章详情（含Markdown解析、点赞区、评论计数）
  postContainer.innerHTML = `
    <img 
      src="${post.cover_image || 'https://picsum.photos/800/400?random=1'}" 
      alt="${post.title}" 
      class="w-full h-64 object-cover rounded mb-6"
    >
    <div class="text-sm text-gray-500 mb-4">
      作者：${post.author || '匿名作者'} · 
      发布时间：${new Date(post.created_at).toLocaleDateString()} · 
      分类：${post.categories?.name || '未分类'}
    </div>
    <h1 class="text-3xl font-bold mb-6">${post.title}</h1>
    <div class="prose max-w-none text-gray-700 mb-8">
      ${marked.parse(post.content)} <!-- 解析Markdown格式内容 -->
    </div>

    <!-- 点赞和评论计数区域 -->
    <div class="flex items-center space-x-8 mt-8 pt-6 border-t">
      <!-- 点赞区 -->
      <div class="flex items-center">
        <button id="like-btn" class="flex items-center text-gray-500 hover:text-red-500 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd" />
          </svg>
          <span id="like-count">0</span>
        </button>
      </div>
      
      <!-- 评论计数区 -->
      <div class="flex items-center text-gray-500">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM6 10a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0zm-3 6a1 1 0 11-2 0 1 1 0 012 0z" clip-rule="evenodd" />
        </svg>
        <span id="comment-count">0</span>
      </div>
    </div>
  `;

  // 加载点赞数、评论数
  await loadLikeCount(post.id);
  await loadCommentCount(post.id);

  // 绑定点赞按钮事件
  document.getElementById('like-btn').addEventListener('click', () => {
    handleLike(post.id);
  });

  // 加载评论列表并绑定评论提交事件
  loadComments(post.id);
  bindCommentSubmit(post.id);
}

// 加载文章点赞数
async function loadLikeCount(postId) {
  const { count, error } = await supabase
    .from('likes')
    .select('id', { count: 'exact', head: true }) 
    .eq('post_id', postId);

  if (error) {
    console.error('点赞数加载失败：', error);
    return;
  }
  document.getElementById('like-count').textContent = count || 0;
}

// 处理点赞逻辑
async function handleLike(postId) {
  const likeBtn = document.getElementById('like-btn');
  // 防止重复点击
  if (likeBtn.disabled) return;
  likeBtn.disabled = true;

  // 提交点赞到数据库
  const { error } = await supabase
    .from('likes')
    .insert([{ post_id: postId }]);

  if (error) {
    console.error('点赞失败：', error);
    alert('点赞失败：' + error.message);
    likeBtn.disabled = false;
    return;
  }

  // 点赞成功：按钮变红+更新计数
  likeBtn.classList.add('text-red-500');
  await loadLikeCount(postId);
  likeBtn.disabled = false;
}

// 加载评论列表
async function loadComments(postId) {
  const commentsContainer = document.getElementById('comments-container');
  // 显示评论加载状态
  commentsContainer.innerHTML = '<div class="text-center py-6"><p class="text-gray-500">加载评论中...</p></div>';

  const { data: comments, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId) 
    .order('created_at', { ascending: true }); 

  if (error) {
    console.error('评论加载失败：', error);
    commentsContainer.innerHTML = '<div class="text-center py-6"><p class="text-red-500">评论加载失败，请刷新</p></div>';
    return;
  }

  // 无评论时显示提示
  if (!comments || comments.length === 0) {
    commentsContainer.innerHTML = '<p class="text-gray-500">暂无评论，快来抢沙发～</p>';
    return;
  }

  // 渲染评论列表
  commentsContainer.innerHTML = comments.map(comment => `
    <div class="border-b border-gray-100 pb-4 mb-4 last:border-0 last:pb-0">
      <div class="flex justify-between items-start">
        <div class="font-medium text-gray-800">${comment.author_name}</div>
        <div class="text-xs text-gray-400">
          ${new Date(comment.created_at).toLocaleString()}
        </div>
      </div>
      <div class="mt-2 text-gray-700">${comment.content}</div>
    </div>
  `).join('');
}

// 绑定评论提交事件
function bindCommentSubmit(postId) {
  const form = document.getElementById('comment-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); 

    // 获取表单数据
    const authorInput = form.querySelector('#author');
    const contentInput = form.querySelector('#content');
    const author = authorInput.value.trim();
    const content = contentInput.value.trim();
    const submitBtn = form.querySelector('button[type="submit"]');

    // 表单验证
    if (!author) {
      alert('请输入你的姓名');
      authorInput.focus();
      return;
    }
    if (!content) {
      alert('请输入评论内容');
      contentInput.focus();
      return;
    }

    // 提交前状态：禁用按钮+显示加载中
    submitBtn.disabled = true;
    submitBtn.textContent = '发布中...';

    // 提交评论到数据库
    const { error } = await supabase
      .from('comments')
      .insert([{
        post_id: postId,
        author_name: author,
        content: content
      }]);

    // 恢复按钮状态
    submitBtn.disabled = false;
    submitBtn.textContent = '发布评论';

    // 处理提交结果
    if (error) {
      console.error('评论提交失败：', error);
      alert('评论发布失败：' + error.message);
      return;
    }

    // 提交成功：清空表单+刷新评论+提示
    form.reset();
    loadComments(postId); // 刷新评论列表
    loadCommentCount(postId); // 刷新评论数
    alert('评论发布成功！');
  });
}

// 加载评论计数
async function loadCommentCount(postId) {
  const { count, error } = await supabase
    .from('comments')
    .select('id', { count: 'exact', head: true }) 
    .eq('post_id', postId);

  if (error) {
    console.error('评论数加载失败：', error);
    return;
  }
  document.getElementById('comment-count').textContent = count || 0;
}

// 页面DOM加载完成后执行
window.addEventListener('DOMContentLoaded', loadPost);