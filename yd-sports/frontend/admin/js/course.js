// ========== 基础配置 ==========
const API_BASE_URL = "http://aliyun.jianghao.xyz:3001/api";
let currentOperation = "add"; // 当前操作类型 add/edit

document.addEventListener("DOMContentLoaded", () => {
  validateLoginStatus();
  initSidebarToggle();
  initLogout();
  loadCourseList();
  initAddCourseBtn();
  initModalClose();
  initCancelBtn();
  initCourseFormSubmit();
  initDeleteConfirm();
});

// ========== 1. 验证登录状态 ==========
function validateLoginStatus() {
  const token = localStorage.getItem("yd_sports_admin_token");
  if (!token) {
    window.location.href = "login.html";
  }
}

// ========== 2. 折叠侧边栏 ==========
function initSidebarToggle() {
  const toggleBtn = document.getElementById("toggleSidebar");
  const sidebar = document.getElementById("sidebar");
  toggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("sidebar-collapsed");
  });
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

// ========== 4. 加载课程列表 ==========
function loadCourseList() {
  const token = localStorage.getItem("yd_sports_admin_token");
  const tableBody = document.getElementById("courseTableBody");
  const total = document.getElementById("courseTotal");

  fetch(`${API_BASE_URL}/course/list`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200 && data.data.length > 0) {
        total.textContent = data.data.length;
        tableBody.innerHTML = "";
        data.data.forEach((course) => {
          const statusText = course.is_show ? "启用" : "禁用";
          const statusClass = course.is_show
            ? "bg-green-100 text-green-700"
            : "bg-gray-100 text-gray-700";

          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="px-6 py-4">
              <div class="w-20 h-14 rounded-md overflow-hidden">
                <img src="${course.cover}" class="w-full h-full object-cover" alt="封面">
              </div>
            </td>
            <td class="px-6 py-4">${course.title}</td>
            <td class="px-6 py-4 text-gray-600">${course.desc.substring(0, 40)}${course.desc.length > 40 ? "..." : ""}</td>
            <td class="px-6 py-4">${course.sort}</td>
            <td class="px-6 py-4">
              <span class="px-2 py-1 text-xs font-semibold rounded-full ${statusClass}">
                ${statusText}
              </span>
            </td>
            <td class="px-6 py-4 text-sm font-medium">
              <button class="text-blue-600 hover:text-blue-800 mr-3" onclick="editCourse(${course.id})">
                <i class="fa-solid fa-edit mr-1"></i>编辑
              </button>
              <button class="text-red-600 hover:text-red-800" onclick="showDeleteModal(${course.id})">
                <i class="fa-solid fa-trash mr-1"></i>删除
              </button>
            </td>`;
          tableBody.appendChild(tr);
        });
      } else {
        total.textContent = "0";
        tableBody.innerHTML = `
          <tr><td colspan="6" class="px-6 py-10 text-center text-gray-500">暂无课程数据</td></tr>`;
      }
    })
    .catch(() => {
      tableBody.innerHTML = `
        <tr><td colspan="6" class="px-6 py-10 text-center text-red-500">加载失败，请检查网络</td></tr>`;
    });
}

// ========== 5. 新增课程 ==========
function initAddCourseBtn() {
  const addBtn = document.getElementById("addCourseBtn");
  addBtn.addEventListener("click", () => {
    currentOperation = "add";
    openCourseModal("新增课程");
  });
}

// ========== 6. 打开Modal（动态插入HTML） ==========
function openCourseModal(title) {
  let modal = document.getElementById("courseModal");
  if (!modal) {
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <div id="courseModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 hidden">
        <div class="bg-white rounded-xl p-6 w-full max-w-2xl modal">
          <div class="flex justify-between items-center mb-4">
            <h3 id="modalTitle" class="text-xl font-bold">${title}</h3>
            <button id="closeModalBtn" class="text-gray-500 hover:text-gray-700">
              <i class="fa-solid fa-times text-xl"></i>
            </button>
          </div>

          <form id="courseForm" class="space-y-4">
            <input type="hidden" id="courseId" name="id" />

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">课程名称 <span class="text-red-500">*</span></label>
              <input type="text" id="courseTitle" name="title" required class="w-full px-4 py-2 border border-gray-300 rounded-lg">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">课程简介</label>
              <textarea id="courseDesc" name="desc" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-lg"></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">排序</label>
              <input type="number" id="courseSort" name="sort" value="0" class="w-full px-4 py-2 border border-gray-300 rounded-lg">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">是否启用</label>
              <select id="courseStatus" name="is_show" class="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="1">启用</option>
                <option value="0">禁用</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">封面上传</label>
              <input type="file" id="courseCover" name="cover" accept="image/*" class="w-full px-2 py-2 border border-gray-300 rounded-lg">
            </div>

            <div class="flex justify-end space-x-3 pt-4 border-t">
              <button type="button" id="cancelBtn" class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">取消</button>
              <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">保存</button>
            </div>
          </form>
        </div>
      </div>`
    );
    modal = document.getElementById("courseModal");
  }
  modal.classList.remove("hidden");
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("courseForm").reset();
  initModalClose();
}

// ========== 7. 关闭Modal ==========
function initModalClose() {
  const modal = document.getElementById("courseModal");
  const closeBtn = document.getElementById("closeModalBtn");
  if (closeBtn)
    closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
  if (modal)
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
}

// ========== 8. 取消按钮 ==========
function initCancelBtn() {
  const cancelBtn = document.getElementById("cancelBtn");
  if (cancelBtn)
    cancelBtn.addEventListener("click", () => {
      document.getElementById("courseModal").classList.add("hidden");
    });
}

// ========== 9. 编辑课程 ==========
function editCourse(id) {
  const token = localStorage.getItem("yd_sports_admin_token");
  currentOperation = "edit";

  fetch(`${API_BASE_URL}/course/detail/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        const course = data.data;
        openCourseModal("编辑课程");
        document.getElementById("courseId").value = course.id;
        document.getElementById("courseTitle").value = course.title;
        document.getElementById("courseDesc").value = course.desc || "";
        document.getElementById("courseSort").value = course.sort || 0;
        document.getElementById("courseStatus").value = course.is_show;
      }
    });
}

// ========== 10. 提交保存（含图片上传） ==========
function initCourseFormSubmit() {
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "courseForm") return;
    e.preventDefault();

    const token = localStorage.getItem("yd_sports_admin_token");
    const formData = new FormData(e.target);
    const id = document.getElementById("courseId").value;

    const url =
      currentOperation === "add"
        ? `${API_BASE_URL}/course/add`
        : `${API_BASE_URL}/course/edit/${id}`;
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
          document.getElementById("courseModal").classList.add("hidden");
          loadCourseList();
        } else {
          alert("保存失败：" + data.msg);
        }
      })
      .catch(() => alert("网络错误，请稍后重试"));
  });
}

// ========== 11. 删除课程 ==========
function showDeleteModal(id) {
  if (!confirm("确认删除该课程？")) return;
  const token = localStorage.getItem("yd_sports_admin_token");

  fetch(`${API_BASE_URL}/course/delete/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        alert("删除成功！");
        loadCourseList();
      } else {
        alert("删除失败：" + data.msg);
      }
    })
    .catch(() => alert("网络错误，删除失败"));
}
