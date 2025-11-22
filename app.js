
        // Data Storage
        const STORAGE_KEYS = {
            USERS: 'socialMediaUsers',
            POSTS: 'socialMediaPosts',
            CURRENT_USER: 'currentUser',
            LAST_VISIT: 'lastVisitTime',
            THEME: 'themePreference',
        };
console.log("check ==>",STORAGE_KEYS);
        // Initialize data if not exists
        function initializeData() {
            if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
                localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
            }

            if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
                localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify([]));
            }
            
            // Set last visit time if not exists
            if (!localStorage.getItem(STORAGE_KEYS.LAST_VISIT)) {
                localStorage.setItem(STORAGE_KEYS.LAST_VISIT, new Date().toISOString());
            }
            
            // Set theme preference if not exists
            if (!localStorage.getItem(STORAGE_KEYS.THEME)) {
                localStorage.setItem(STORAGE_KEYS.THEME, 'light');
            }
        }

        // Get data from localStorage
        function getData(key) {
            return JSON.parse(localStorage.getItem(key)) || [];
        }

        // Save data to localStorage
        function saveData(key, data) {
            localStorage.setItem(key, JSON.stringify(data));
        }

        // Theme Management
        function initializeTheme() {
            const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
            setTheme(savedTheme);
            updateThemeToggleButton(savedTheme);
        }

        function setTheme(theme) {
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem(STORAGE_KEYS.THEME, theme);
        }

        function toggleTheme() {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            setTheme(newTheme);
            updateThemeToggleButton(newTheme);
        }

        function updateThemeToggleButton(theme) {
            const themeToggle = document.getElementById('theme-toggle');
            themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
            themeToggle.title = `Switch to ${theme === 'light' ? 'dark' : 'light'} mode`;
        }

        // Convert image to base64 for storage
        function convertImageToBase64(file, callback) {
            const reader = new FileReader();
            reader.onload = function(e) {
                callback(e.target.result);
            };
            reader.readAsDataURL(file);
        }

        // User Management
        function registerUser(username, email, password, avatarFile) {
            const users = getData(STORAGE_KEYS.USERS);

            // Check if user already exists
            if (users.find(user => user.username === username)) {
                alert('Username already exists!');
                return false;
            }

            if (users.find(user => user.email === email)) {
                alert('Email already exists!');
                return false;
            }

            // Convert avatar image to base64
            convertImageToBase64(avatarFile, function(avatarBase64) {
                // Add new user
                users.push({
                    id: Date.now().toString(),
                    username,
                    email,
                    password, // In a real app, this should be hashed
                    avatar: avatarBase64,
                    joinedDate: new Date().toISOString()
                });

                saveData(STORAGE_KEYS.USERS, users);
            });

            return true;
        }

        function loginUser(username, password) {
            const users = getData(STORAGE_KEYS.USERS);
            const user = users.find(u => u.username === username && u.password === password);

            if (user) {
                localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
                // Update last visit time
                localStorage.setItem(STORAGE_KEYS.LAST_VISIT, new Date().toISOString());
                return user;
            }

            return null;
        }

        function getCurrentUser() {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
        }

        function logoutUser() {
            localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
            showLoginModal();
            updateUI();
        }

        // Post Management
        function createPost(content, userId, imageFile) {
            const posts = getData(STORAGE_KEYS.POSTS);

            if (imageFile) {
                convertImageToBase64(imageFile, function(imageBase64) {
                    const newPost = {
                        id: Date.now().toString(),
                        userId,
                        content,
                        image: imageBase64,
                        timestamp: new Date().toISOString(),
                        likes: [],
                        reactions: {},
                        comments: []
                    };

                    posts.unshift(newPost); // Add to beginning of array
                    saveData(STORAGE_KEYS.POSTS, posts);
                    renderPosts();
                    updateDashboard();
                });
            } else {
                const newPost = {
                    id: Date.now().toString(),
                    userId,
                    content,
                    image: null,
                    timestamp: new Date().toISOString(),
                    likes: [],
                    reactions: {},
                    comments: []
                };

                posts.unshift(newPost); // Add to beginning of array
                saveData(STORAGE_KEYS.POSTS, posts);
                return newPost;
            }
        }

        function deletePost(postId, userId) {
            const posts = getData(STORAGE_KEYS.POSTS);
            const postIndex = posts.findIndex(post => post.id === postId);

            if (postIndex !== -1 && posts[postIndex].userId === userId) {
                posts.splice(postIndex, 1);
                saveData(STORAGE_KEYS.POSTS, posts);
                return true;
            }

            return false;
        }

        function editPost(postId, userId, indecription) {
            const posts = getData(STORAGE_KEYS.POSTS);
            const post = posts.find(p => p.id === postId && p.userId === userId);

            if (post) {
                post.content = indecription;
                post.edited = true;
                post.editTimestamp = new Date().toISOString();
                saveData(STORAGE_KEYS.POSTS, posts);
                return true;
            }

            return false;
        }

        function likePost(postId, userId) {
            const posts = getData(STORAGE_KEYS.POSTS);
            const post = posts.find(p => p.id === postId);

            if (post) {
                const likeIndex = post.likes.indexOf(userId);

                if (likeIndex === -1) {
                    // Add like
                    post.likes.push(userId);
                } else {
                    // Remove like
                    post.likes.splice(likeIndex, 1);
                }

                saveData(STORAGE_KEYS.POSTS, posts);
                return true;
            }

            return false;
        }

        function addReaction(postId, userId, reaction) {
            const posts = getData(STORAGE_KEYS.POSTS);
            const post = posts.find(p => p.id === postId);

            if (post) {
                if (!post.reactions) {
                    post.reactions = {};
                }

                // Remove any existing reaction from this user
                Object.keys(post.reactions).forEach(key => {
                    const index = post.reactions[key].indexOf(userId);
                    if (index !== -1) {
                        post.reactions[key].splice(index, 1);
                    }
                });

                // Add new reaction
                if (!post.reactions[reaction]) {
                    post.reactions[reaction] = [];
                }

                post.reactions[reaction].push(userId);
                saveData(STORAGE_KEYS.POSTS, posts);
                return true;
            }

            return false;
        }

        function addComment(postId, userId, content) {
            const posts = getData(STORAGE_KEYS.POSTS);
            const post = posts.find(p => p.id === postId);

            if (post) {
                const newComment = {
                    id: Date.now().toString(),
                    userId,
                    content,
                    timestamp: new Date().toISOString()
                };

                post.comments.push(newComment);
                saveData(STORAGE_KEYS.POSTS, posts);
                return newComment;
            }

            return null;
        }

        function deleteComment(postId, commentId, userId) {
            const posts = getData(STORAGE_KEYS.POSTS);
            const post = posts.find(p => p.id === postId);

            if (post) {
                const commentIndex = post.comments.findIndex(c => c.id === commentId && c.userId === userId);

                if (commentIndex !== -1) {
                    post.comments.splice(commentIndex, 1);
                    saveData(STORAGE_KEYS.POSTS, posts);
                    return true;
                }
            }

            return false;
        }

        function editComment(postId, commentId, userId, indecription) {
            const posts = getData(STORAGE_KEYS.POSTS);
            const post = posts.find(p => p.id === postId);

            if (post) {
                const comment = post.comments.find(c => c.id === commentId && c.userId === userId);

                if (comment) {
                    comment.content = indecription;
                    comment.edited = true;
                    comment.editTimestamp = new Date().toISOString();
                    saveData(STORAGE_KEYS.POSTS, posts);
                    return true;
                }
            }

            return false;
        }

        // UI Functions
        function formatDate(dateString) {
            const date = new Date(dateString);
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / (1000 * 60));
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

            if (diffMins < 1) {
                return 'Just now';
            } else if (diffMins < 60) {
                return `${diffMins} min ago`;
            } else if (diffHours < 24) {
                return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
            } else if (diffDays < 7) {
                return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
            } else {
                return date.toLocaleDateString();
            }
        }

        // Sort posts by time
        function sortPosts(posts, sortOrder) {
            const sortedPosts = [...posts];
            
            if (sortOrder === 'newest') {
                return sortedPosts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            } else if (sortOrder === 'oldest') {
                return sortedPosts.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            }
            
            return sortedPosts;
        }

        // Check for new posts since last visit
        function checkForNewPosts() {
            const lastVisit = localStorage.getItem(STORAGE_KEYS.LAST_VISIT);
            const posts = getData(STORAGE_KEYS.POSTS);
            
            if (!lastVisit) return 0;
            
            const newPostsCount = posts.filter(post => 
                new Date(post.timestamp) > new Date(lastVisit)
            ).length;
            
            return newPostsCount;
        }

        // Update new posts badge
        function updateNewPostsBadge() {
            const newPostsCount = checkForNewPosts();
            const badge = document.getElementById('new-posts-badge');
            
            if (newPostsCount > 0) {
                badge.textContent = `${newPostsCount} New Post${newPostsCount > 1 ? 's' : ''} Available!`;
                badge.style.display = 'block';
            } else {
                badge.style.display = 'none';
            }
        }

        // Mark all posts as seen
        function markPostsAsSeen() {
            localStorage.setItem(STORAGE_KEYS.LAST_VISIT, new Date().toISOString());
            updateNewPostsBadge();
            renderPosts(); // Re-render to remove "new" styling
        }

        function renderPosts() {
            const postsContainer = document.getElementById('posts-container');
            let posts = getData(STORAGE_KEYS.POSTS);
            const currentUser = getCurrentUser();
            const lastVisit = localStorage.getItem(STORAGE_KEYS.LAST_VISIT);
            
            // Get current sort order
            const activeSortBtn = document.querySelector('.sort-btn.active');
            const sortOrder = activeSortBtn.id === 'sort-newest' ? 'newest' : 'oldest';
            
            // Sort posts
            posts = sortPosts(posts, sortOrder);

            postsContainer.innerHTML = '';

            if (posts.length === 0) {
                postsContainer.innerHTML = '<div class="post"><p>No posts yet. Be the first to post!</p></div>';
                return;
            }

            posts.forEach(post => {
                const user = getData(STORAGE_KEYS.USERS).find(u => u.id === post.userId);
                if (!user) return;

                const isLiked = post.likes.includes(currentUser.id);
                const userReaction = Object.keys(post.reactions || {}).find(reaction =>
                    post.reactions[reaction].includes(currentUser.id)
                );
                
                // Check if post is new (created after last visit)
                const isNew = lastVisit && new Date(post.timestamp) > new Date(lastVisit);

                const postElement = document.createElement('div');
                postElement.className = `post ${isNew ? 'new' : ''}`;
                postElement.innerHTML = `
                    <div class="post-header">
                        <div class="post-avatar">
                            <img src="${user.avatar}" alt="${user.username}">
                        </div>
                        <div>
                            <div class="post-user">${user.username}</div>
                            <div class="post-time">${formatDate(post.timestamp)}${post.edited ? ' (edited)' : ''}</div>
                        </div>
                        ${post.userId === currentUser.id ? `
                            <div style="margin-left: auto;">
                                <button class="action-btn edit-post-btn" data-post-id="${post.id}">Edit</button>
                                <button class="action-btn delete-post-btn" data-post-id="${post.id}">Delete</button>
                            </div>
                        ` : ''}
                    </div>
                    <div class="post-content">
                        <p>${post.content}</p>
                        ${post.image ? `<img src="${post.image}" class="post-image" alt="Post image">` : ''}
                    </div>
                    <div class="post-actions">
                        <div class="reactions-container">
                            <button class="action-btn like-btn ${isLiked ? 'active' : ''}" data-post-id="${post.id}">
                                <span>👍</span> Like (${post.likes.length})
                            </button>
                            <div class="reactions-panel" id="reactions-${post.id}">
                                <span class="reaction" data-reaction="❤️">❤️</span>
                                <span class="reaction" data-reaction="😂">😂</span>
                                <span class="reaction" data-reaction="😮">😮</span>
                                <span class="reaction" data-reaction="😢">😢</span>
                                <span class="reaction" data-reaction="😡">😡</span>
                            </div>
                        </div>
                        <button class="action-btn show-comments-btn" data-post-id="${post.id}">
                            💬 Comment (${post.comments.length})
                        </button>
                        ${userReaction ? `
                            <button class="action-btn user-reaction" data-post-id="${post.id}">
                                ${userReaction} Reacted
                            </button>
                        ` : ''}
                    </div>
                    <div class="comments-section" id="comments-${post.id}" style="display: none;">
                        ${post.comments.map(comment => {
                            const commentUser = getData(STORAGE_KEYS.USERS).find(u => u.id === comment.userId);
                            return `
                                <div class="comment">
                                    <div class="comment-avatar">
                                        <img src="${commentUser.avatar}" alt="${commentUser.username}">
                                    </div>
                                    <div class="comment-content">
                                        <div class="comment-header">
                                            <div class="comment-user">${commentUser.username}</div>
                                            <div class="comment-time">${formatDate(comment.timestamp)}${comment.edited ? ' (edited)' : ''}</div>
                                        </div>
                                        <div class="comment-text">${comment.content}</div>
                                        ${comment.userId === currentUser.id ? `
                                            <div class="comment-actions">
                                                <button class="comment-action edit-comment-btn" data-post-id="${post.id}" data-comment-id="${comment.id}">Edit</button>
                                                <button class="comment-action delete-comment-btn" data-post-id="${post.id}" data-comment-id="${comment.id}">Delete</button>
                                            </div>
                                        ` : ''}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                        <div class="add-comment">
                            <input type="text" class="comment-input" id="comment-input-${post.id}" placeholder="Write a comment...">
                            <button class="comment-btn" data-post-id="${post.id}">Comment</button>
                        </div>
                    </div>
                `;

                postsContainer.appendChild(postElement);
            });

            // Add event listeners
            document.querySelectorAll('.like-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    const postId = this.getAttribute('data-post-id');
                    likePost(postId, currentUser.id);
                    renderPosts();
                });
            });

            document.querySelectorAll('.reactions-container').forEach(container => {
                const likeBtn = container.querySelector('.like-btn');
                const reactionsPanel = container.querySelector('.reactions-panel');

                likeBtn.addEventListener('mouseenter', function () {
                    reactionsPanel.classList.add('show');
                });

                container.addEventListener('mouseleave', function () {
                    reactionsPanel.classList.remove('show');
                });

                container.querySelectorAll('.reaction').forEach(reaction => {
                    reaction.addEventListener('click', function () {
                        const postId = likeBtn.getAttribute('data-post-id');
                        const reactionType = this.getAttribute('data-reaction');
                        addReaction(postId, currentUser.id, reactionType);
                        renderPosts();
                    });
                });
            });

            document.querySelectorAll('.show-comments-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    const postId = this.getAttribute('data-post-id');
                    const commentsSection = document.getElementById(`comments-${postId}`);
                    commentsSection.style.display = commentsSection.style.display === 'none' ? 'block' : 'none';
                });
            });

            document.querySelectorAll('.comment-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    const postId = this.getAttribute('data-post-id');
                    const commentInput = document.getElementById(`comment-input-${postId}`);
                    const content = commentInput.value.trim();

                    if (content) {
                        addComment(postId, currentUser.id, content);
                        commentInput.value = '';
                        renderPosts();
                    }
                });
            });

            document.querySelectorAll('.delete-post-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    const postId = this.getAttribute('data-post-id');
                    if (confirm('Are you sure you want to delete this post?')) {
                        deletePost(postId, currentUser.id);
                        renderPosts();
                        updateDashboard();
                    }
                });
            });

            document.querySelectorAll('.edit-post-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    const postId = this.getAttribute('data-post-id');
                    const post = getData(STORAGE_KEYS.POSTS).find(p => p.id === postId);

                    if (post) {
                        const indecription = prompt('Edit your post:', post.content);
                        if (indecription !== null && indecription.trim() !== '') {
                            editPost(postId, currentUser.id, indecription.trim());
                            renderPosts();
                        }
                    }
                });
            });

            document.querySelectorAll('.delete-comment-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    const postId = this.getAttribute('data-post-id');
                    const commentId = this.getAttribute('data-comment-id');

                    if (confirm('Are you sure you want to delete this comment?')) {
                        deleteComment(postId, commentId, currentUser.id);
                        renderPosts();
                        updateDashboard();
                    }
                });
            });

            document.querySelectorAll('.edit-comment-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    const postId = this.getAttribute('data-post-id');
                    const commentId = this.getAttribute('data-comment-id');
                    const post = getData(STORAGE_KEYS.POSTS).find(p => p.id === postId);

                    if (post) {
                        const comment = post.comments.find(c => c.id === commentId);
                        if (comment) {
                            const indecription = prompt('Edit your comment:', comment.content);
                            if (indecription !== null && indecription.trim() !== '') {
                                editComment(postId, commentId, currentUser.id, indecription.trim());
                                renderPosts();
                            }
                        }
                    }
                });
            });
        }

        function renderUsers() {
            const usersList = document.getElementById('users-list');
            const users = getData(STORAGE_KEYS.USERS);
            const currentUser = getCurrentUser();

            usersList.innerHTML = '';

            if (users.length === 0) {
                usersList.innerHTML = '<p>No users found.</p>';
                return;
            }

            users.forEach(user => {
                if (user.id === currentUser.id) return; // Skip current user

                const userElement = document.createElement('div');
                userElement.className = 'user-item';
                userElement.innerHTML = `
                    <div class="user-item-avatar">
                        <img src="${user.avatar}" alt="${user.username}">
                    </div>
                    <div class="user-item-info">
                        <div class="user-item-name">${user.username}</div>
                        <div class="user-item-joined">Joined ${formatDate(user.joinedDate)}</div>
                    </div>
                `;

                usersList.appendChild(userElement);
            });
        }

        function updateUI() {
            const currentUser = getCurrentUser();
            const header = document.querySelector('header');
            const mainContent = document.querySelector('.main-content');
            const dashboardSection = document.getElementById('dashboard-section');
            const usersSection = document.getElementById('users-section');

            if (currentUser) {
                // User is logged in
                document.getElementById('user-avatar').innerHTML = `<img src="${currentUser.avatar}" alt="${currentUser.username}">`;
                document.getElementById('username').textContent = currentUser.username;
                header.style.display = 'block';
                mainContent.style.display = 'flex';
                dashboardSection.style.display = 'none';
                usersSection.style.display = 'none';
                renderPosts();
                updateNewPostsBadge();
            } else {
                // User is not logged in
                header.style.display = 'none';
                mainContent.style.display = 'none';
                dashboardSection.style.display = 'none';
                usersSection.style.display = 'none';
                showLoginModal();
            }
        }

        function updateDashboard() {
            const currentUser = getCurrentUser();
            if (!currentUser) return;

            const posts = getData(STORAGE_KEYS.POSTS);
            const userPosts = posts.filter(post => post.userId === currentUser.id);
            const totalLikes = userPosts.reduce((sum, post) => sum + post.likes.length, 0);
            const totalComments = userPosts.reduce((sum, post) => sum + post.comments.length, 0);

            document.getElementById('posts-count').textContent = userPosts.length;
            document.getElementById('likes-count').textContent = totalLikes;
            document.getElementById('comments-count').textContent = totalComments;

            const userPostsContainer = document.getElementById('user-posts');
            userPostsContainer.innerHTML = '';

            if (userPosts.length === 0) {
                userPostsContainer.innerHTML = '<p>You haven\'t posted anything yet.</p>';
                return;
            }

            userPosts.forEach(post => {
                const postElement = document.createElement('div');
                postElement.className = 'post';
                postElement.innerHTML = `
                    <div class="post-header">
                        <div class="post-avatar">
                            <img src="${currentUser.avatar}" alt="${currentUser.username}">
                        </div>
                        <div>
                            <div class="post-user">${currentUser.username}</div>
                            <div class="post-time">${formatDate(post.timestamp)}</div>
                        </div>
                    </div>
                    <div class="post-content">
                        <p>${post.content}</p>
                        ${post.image ? `<img src="${post.image}" class="post-image" alt="Post image">` : ''}
                    </div>
                    <div class="post-actions">
                        <div class="action-btn">
                            <span>👍</span> ${post.likes.length} Likes
                        </div>
                        <div class="action-btn">
                            <span>💬</span> ${post.comments.length} Comments
                        </div>
                    </div>
                `;

                userPostsContainer.appendChild(postElement);
            });
        }

        function showLoginModal() {
            document.getElementById('login-modal').classList.add('show');
        }

        function hideLoginModal() {
            document.getElementById('login-modal').classList.remove('show');
        }

        function showSignupModal() {
            document.getElementById('signup-modal').classList.add('show');
        }

        function hideSignupModal() {
            document.getElementById('signup-modal').classList.remove('show');
        }

        function showAddPostModal() {
            document.getElementById('add-post-modal').classList.add('show');
        }

        function hideAddPostModal() {
            document.getElementById('add-post-modal').classList.remove('show');
            document.getElementById('post-image-preview').style.display = 'none';
            document.getElementById('post-image-preview').src = '';
        }

        function showDashboard() {
            document.querySelector('.main-content').style.display = 'none';
            document.getElementById('dashboard-section').style.display = 'block';
            document.getElementById('users-section').style.display = 'none';
            updateDashboard();
        }

        function showHome() {
            document.querySelector('.main-content').style.display = 'flex';
            document.getElementById('dashboard-section').style.display = 'none';
            document.getElementById('users-section').style.display = 'none';
            markPostsAsSeen(); // Mark posts as seen when returning to home
        }

        function showUsers() {
            document.querySelector('.main-content').style.display = 'none';
            document.getElementById('dashboard-section').style.display = 'none';
            document.getElementById('users-section').style.display = 'block';
            renderUsers();
        }

        // Event Listeners
        document.addEventListener('DOMContentLoaded', function () {
            initializeData();
            initializeTheme();
            updateUI();

            // Theme toggle
            document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

            // Avatar preview
            document.getElementById('signup-avatar').addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        document.getElementById('avatar-preview').src = e.target.result;
                        document.getElementById('avatar-preview').style.display = 'block';
                    };
                    reader.readAsDataURL(file);
                }
            });

            // Post image preview
            document.getElementById('post-image').addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        document.getElementById('post-image-preview').src = e.target.result;
                        document.getElementById('post-image-preview').style.display = 'block';
                    };
                    reader.readAsDataURL(file);
                }
            });

            // Sort buttons
            document.querySelectorAll('.sort-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    renderPosts();
                });
            });

            // New posts badge
            document.getElementById('new-posts-badge').addEventListener('click', function() {
                markPostsAsSeen();
            });

            // Login form
            document.getElementById('login-form').addEventListener('submit', function (e) {
                e.preventDefault();
                const username = document.getElementById('login-username').value;
                const password = document.getElementById('login-password').value;

                const user = loginUser(username, password);
                if (user) {
                    hideLoginModal();
                    updateUI();
                } else {
                    alert('Invalid username or password!');
                }
            });

            // Signup form
            document.getElementById('signup-form').addEventListener('submit', function (e) {
                e.preventDefault();
                const username = document.getElementById('signup-username').value;
                const email = document.getElementById('signup-email').value;
                const password = document.getElementById('signup-password').value;
                const avatarFile = document.getElementById('signup-avatar').files[0];

                if (!avatarFile) {
                    alert('Please select a profile picture!');
                    return;
                }

                if (registerUser(username, email, password, avatarFile)) {
                    alert('Registration successful! Please login.');
                    hideSignupModal();
                    showLoginModal();
                }
            });

            // Add post form
            document.getElementById('add-post-form').addEventListener('submit', function (e) {
                e.preventDefault();
                const content = document.getElementById('post-content').value;
                const imageFile = document.getElementById('post-image').files[0];
                const currentUser = getCurrentUser();

                if (content.trim() !== '') {
                    createPost(content, currentUser.id, imageFile);
                    document.getElementById('post-content').value = '';
                    document.getElementById('post-image').value = '';
                    hideAddPostModal();
                }
            });

            // Modal close buttons
            document.getElementById('close-add-post').addEventListener('click', hideAddPostModal);
            document.getElementById('close-login').addEventListener('click', hideLoginModal);
            document.getElementById('close-signup').addEventListener('click', hideSignupModal);

            // Auth links
            document.getElementById('show-signup').addEventListener('click', function (e) {
                e.preventDefault();
                hideLoginModal();
                showSignupModal();
            });

            document.getElementById('show-login').addEventListener('click', function (e) {
                e.preventDefault();
                hideSignupModal();
                showLoginModal();
            });

            // Navigation
            document.getElementById('add-post-btn').addEventListener('click', function (e) {
                e.preventDefault();
                showAddPostModal();
            });

            document.getElementById('dashboard-link').addEventListener('click', function (e) {
                e.preventDefault();
                showDashboard();
            });

            document.getElementById('users-link').addEventListener('click', function (e) {
                e.preventDefault();
                showUsers();
            });

            document.getElementById('home-link').addEventListener('click', function (e) {
                e.preventDefault();
                showHome();
            });

            document.getElementById('logout-btn').addEventListener('click', logoutUser);

            // Close modals when clicking outside
            window.addEventListener('click', function (e) {
                if (e.target.classList.contains('modal')) {
                    e.target.classList.remove('show');
                }
            });
        });
    // online firend
    let onlinefriend=document.getElementById('onlinefriend').innerHTML+=`${onlinefriend}`;
    
