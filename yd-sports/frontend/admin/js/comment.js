// ========== 基础配置 ==========
const API_BASE_URL = "http://aliyun.jianghao.xyz:3001/api";
let currentOperation = "add";

document.addEventListener("DOMContentLoaded", () => {
  validateLoginStatus();
  initSidebarToggle();
  initLogout();
  loadCommentList();
  initAddCommentBtn();
  initModalClose();
  initCancelBtn();
  initCommentFormSubmit();
});

// ========== 1. 验证登录状态 ==========
function validateLoginStatus() {
  const token = localStorage.getItem("yd_sports_admin_token");
  if (!token) window.location.href = "login.html";
}

// ========== 2. 折叠侧边栏 ==========
function initSidebarToggle() {
  const toggleBtn = document.getElementById("toggleSidebar");
  const sidebar = document.getElementById("sidebar");
  toggleBtn.addEventListener("click", () => sidebar.classList.toggle("sidebar-collapsed"));
}

// ========== 3. 退出登录 ==========
function initLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  logoutBtn.addEventListener("click", () => {
    if (confirm("确定退出登录？")) {
      localStorage.removeItem("yd_sports_admin_token");
      window.location.href = "login.html";
    }
  });
}

// ========== 4. 加载评价列表 ==========
function loadCommentList() {
  const token = localStorage.getItem("yd_sports_admin_token");
  const tableBody = document.getElementById("commentTableBody");
  const total = document.getElementById("commentTotal");

  fetch(`${API_BASE_URL}/comment/list`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200 && data.data.length > 0) {
        total.textContent = data.data.length;
        tableBody.innerHTML = "";
        data.data.forEach((cmt) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="px-6 py-4">
              <div class="w-12 h-12 rounded-full overflow-hidden">
                <img src="${cmt.avatar}" alt="${cmt.username}" class="w-full h-full object-cover">
              </div>
            </td>
            <td class="px-6 py-4">${cmt.username}</td>
            <td class="px-6 py-4">${cmt.course}</td>
            <td class="px-6 py-4 text-gray-600">${cmt.content.substring(0, 60)}${cmt.content.length > 60 ? "..." : ""}</td>
            <td class="px-6 py-4 text-sm font-medium">
              <button class="text-blue-600 hover:text-blue-800 mr-3" onclick="editComment(${cmt.id})">
                <i class="fa-solid fa-edit mr-1"></i>编辑
              </button>
              <button class="text-red-600 hover:text-red-800" onclick="deleteComment(${cmt.id})">
                <i class="fa-solid fa-trash mr-1"></i>删除
              </button>
            </td>`;
          tableBody.appendChild(tr);
        });
      } else {
        total.textContent = "0";
        tableBody.innerHTML = `
          <tr><td colspan="5" class="px-6 py-10 text-center text-gray-500">暂无评价数据</td></tr>`;
      }
    })
    .catch(() => {
      tableBody.innerHTML = `
        <tr><td colspan="5" class="px-6 py-10 text-center text-red-500">加载失败，请检查网络</td></tr>`;
    });
}

// ========== 5. 新增评价按钮 ==========
function initAddCommentBtn() {
  const addBtn = document.getElementById("addCommentBtn");
  addBtn.addEventListener("click", () => {
    currentOperation = "add";
    document.getElementById("modalTitle").textContent = "新增评价";
    document.getElementById("commentForm").reset();
    document.getElementById("commentId").value = "";
    document.getElementById("avatarPreview").innerHTML =
      '<i class="fa-solid fa-user text-gray-400 text-2xl"></i>';
    document.getElementById("commentModal").classList.remove("hidden");
  });
}

// ========== 6. 关闭弹窗 ==========
function initModalClose() {
  const modal = document.getElementById("commentModal");
  const closeBtn = document.getElementById("closeModalBtn");
  if (closeBtn)
    closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
}

// ========== 7. 取消按钮 ==========
function initCancelBtn() {
  document.getElementById("cancelBtn").addEventListener("click", () => {
    document.getElementById("commentModal").classList.add("hidden");
  });
}

// ========== 8. 头像预览 ==========
function previewAvatar(input) {
  const file = input.files[0];
  const preview = document.getElementById("avatarPreview");
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.innerHTML = `<img src="${e.target.result}" alt="头像预览" class="w-full h-full object-cover rounded-full">`;
    };
    reader.readAsDataURL(file);
  }
}

// ========== 9. 编辑评价 ==========
function editComment(id) {
  const token = localStorage.getItem("yd_sports_admin_token");
  const modal = document.getElementById("commentModal");
  currentOperation = "edit";
  document.getElementById("modalTitle").textContent = "编辑评价";

  fetch(`${API_BASE_URL}/comment/detail/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        const cmt = data.data;
        document.getElementById("commentId").value = cmt.id;
        document.getElementById("commentUsername").value = cmt.username;
        document.getElementById("commentCourse").value = cmt.course;
        document.getElementById("commentContent").value = cmt.content;
        document.getElementById("avatarPreview").innerHTML = `<img src="${cmt.avatar}" class="w-full h-full object-cover rounded-full">`;
        modal.classList.remove("hidden");
      } else {
        alert("加载失败：" + data.msg);
      }
    })
    .catch(() => alert("网络错误，加载详情失败"));
}

// ========== 10. 表单提交（FormData 上传头像） ==========
function initCommentFormSubmit() {
  const form = document.getElementById("commentForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const token = localStorage.getItem("yd_sports_admin_token");
    const commentId = document.getElementById("commentId").value;
    const formData = new FormData(form);
    const url =
      currentOperation === "add"
        ? `${API_BASE_URL}/comment/add`
        : `${API_BASE_URL}/comment/edit/${commentId}`;
    const method = currentOperation === "add" ? "POST" : "PUT";

    fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === 200) {
          alert("保存成功！");
          document.getElementById("commentModal").classList.add("hidden");
          loadCommentList();
        } else {
          alert("保存失败：" + data.msg);
        }
      })
      .catch(() => alert("网络错误，请稍后再试"));
  });
}

// ========== 11. 删除评价 ==========
function deleteComment(id) {
  if (!confirm("确认删除该评价？")) return;
  const token = localStorage.getItem("yd_sports_admin_token");

  fetch(`${API_BASE_URL}/comment/delete/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        alert("删除成功！");
        loadCommentList();
      } else {
        alert("删除失败：" + data.msg);
      }
    })
    .catch(() => alert("网络错误，删除失败"));
}
