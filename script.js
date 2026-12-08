var STORAGE_KEY = "students";

var students = [];
var editingId = null;
var newRowId = null;

var exampleStudents = [
  { id: "STU-001", firstName: "Sara", lastName: "Ben Ali", email: "sara.benali@example.com", phone: "+216 55 123 456", gender: "Female", birthDate: "2003-04-12", level: "Licence 2", department: "Computer Science" },
  { id: "STU-002", firstName: "Ahmed", lastName: "Trabelsi", email: "ahmed.trabelsi@example.com", phone: "+216 98 765 432", gender: "Male", birthDate: "2002-09-30", level: "Licence 3", department: "E-Business" },
  { id: "STU-003", firstName: "Yasmine", lastName: "Gharbi", email: "yasmine.gharbi@example.com", phone: "+216 22 334 455", gender: "Female", birthDate: "2004-01-18", level: "Licence 1", department: "Management" },
  { id: "STU-004", firstName: "Karim", lastName: "Mansour", email: "karim.mansour@example.com", phone: "+216 50 667 788", gender: "Male", birthDate: "2001-11-05", level: "Master 1", department: "Accounting" }
];

var sidebar = document.getElementById("sidebar");
var menuBtn = document.getElementById("menuBtn");
var navDashboard = document.getElementById("navDashboard");
var navStudents = document.getElementById("navStudents");
var navAdd = document.getElementById("navAdd");

var statTotal = document.getElementById("statTotal");
var statMale = document.getElementById("statMale");
var statFemale = document.getElementById("statFemale");

var formSection = document.getElementById("formSection");
var formTitle = document.getElementById("formTitle");
var formError = document.getElementById("formError");
var studentForm = document.getElementById("studentForm");
var cancelBtn = document.getElementById("cancelBtn");
var addBtn = document.getElementById("addBtn");

var idInput = document.getElementById("studentId");
var firstNameInput = document.getElementById("firstName");
var lastNameInput = document.getElementById("lastName");
var emailInput = document.getElementById("email");
var phoneInput = document.getElementById("phone");
var genderInput = document.getElementById("gender");
var birthDateInput = document.getElementById("birthDate");
var levelInput = document.getElementById("level");
var departmentInput = document.getElementById("department");

var searchInput = document.getElementById("searchInput");
var genderFilter = document.getElementById("genderFilter");
var levelFilter = document.getElementById("levelFilter");
var sortSelect = document.getElementById("sortSelect");
var clearBtn = document.getElementById("clearBtn");
var resultCount = document.getElementById("resultCount");
var studentTable = document.getElementById("studentTable");
var toast = document.getElementById("toast");

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function loadStudents() {
  var data = localStorage.getItem(STORAGE_KEY);

  if (data === null) {
    students = exampleStudents;
    saveStudents();
  } else {
    students = JSON.parse(data);
  }
}

function showToast(message, type) {
  toast.textContent = message;
  toast.className = "toast show " + type;

  setTimeout(function () {
    toast.className = "toast";
  }, 3000);
}

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function findStudent(id) {
  for (var i = 0; i < students.length; i++) {
    if (students[i].id === id) {
      return students[i];
    }
  }
  return null;
}

function generateId() {
  var max = 0;
  for (var i = 0; i < students.length; i++) {
    var number = parseInt(students[i].id.replace("STU-", ""));
    if (number > max) {
      max = number;
    }
  }
  var next = String(max + 1);
  while (next.length < 3) {
    next = "0" + next;
  }
  return "STU-" + next;
}

function idNumber(id) {
  return parseInt(id.replace("STU-", ""));
}

function updateStats() {
  var male = 0;
  var female = 0;

  for (var i = 0; i < students.length; i++) {
    if (students[i].gender === "Male") {
      male++;
    } else if (students[i].gender === "Female") {
      female++;
    }
  }

  statTotal.textContent = students.length;
  statMale.textContent = male;
  statFemale.textContent = female;
}

function getVisibleStudents() {
  var search = searchInput.value.toLowerCase().trim();
  var gender = genderFilter.value;
  var level = levelFilter.value;
  var sort = sortSelect.value;

  var result = students.filter(function (s) {
    var fullName = (s.firstName + " " + s.lastName).toLowerCase();
    var matchSearch =
      fullName.indexOf(search) !== -1 ||
      s.id.toLowerCase().indexOf(search) !== -1 ||
      s.email.toLowerCase().indexOf(search) !== -1;
    var matchGender = gender === "" || s.gender === gender;
    var matchLevel = level === "" || s.level === level;

    return matchSearch && matchGender && matchLevel;
  });

  result.sort(function (a, b) {
    if (sort === "name-asc" || sort === "name-desc") {
      var nameA = (a.firstName + " " + a.lastName).toLowerCase();
      var nameB = (b.firstName + " " + b.lastName).toLowerCase();
      var compare = nameA.localeCompare(nameB);
      return sort === "name-asc" ? compare : -compare;
    }
    var diff = idNumber(a.id) - idNumber(b.id);
    return sort === "id-asc" ? diff : -diff;
  });

  return result;
}

function displayStudents() {
  var list = getVisibleStudents();
  var html = "";

  if (list.length === 0) {
    html = '<tr><td colspan="7" class="empty-row">No students found. Try changing your search or add a new student.</td></tr>';
  }

  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    var badgeClass = s.gender === "Male" ? "badge-male" : "badge-female";
    var rowClass = s.id === newRowId ? "row-new" : "";

    html += '<tr data-id="' + s.id + '" class="' + rowClass + '">';
    html += "<td>" + escapeHtml(s.id) + "</td>";
    html += "<td>" + escapeHtml(s.firstName + " " + s.lastName) +
            '<span class="sub-text">' + escapeHtml(s.department) + "</span></td>";
    html += "<td>" + escapeHtml(s.email) + "</td>";
    html += "<td>" + escapeHtml(s.phone) + "</td>";
    html += '<td><span class="badge ' + badgeClass + '">' + s.gender + "</span></td>";
    html += "<td>" + escapeHtml(s.level) + "</td>";
    html += '<td><div class="actions">' +
            '<button class="btn btn-small btn-edit" data-action="edit" data-id="' + s.id + '">Edit</button>' +
            '<button class="btn btn-small btn-delete" data-action="delete" data-id="' + s.id + '">Delete</button>' +
            "</div></td>";
    html += "</tr>";
  }

  studentTable.innerHTML = html;
  resultCount.textContent = "Showing " + list.length + " of " + students.length + " students";
  newRowId = null;
}

function refreshScreen() {
  updateStats();
  displayStudents();
}

function showFormError(message) {
  formError.textContent = message;
  formError.classList.remove("hidden");
}

function openForm(student) {
  studentForm.reset();
  formError.classList.add("hidden");

  if (student === null) {
    editingId = null;
    formTitle.textContent = "Add a new student";
    idInput.value = generateId();
  } else {
    editingId = student.id;
    formTitle.textContent = "Edit student " + student.id;
    idInput.value = student.id;
    firstNameInput.value = student.firstName;
    lastNameInput.value = student.lastName;
    emailInput.value = student.email;
    phoneInput.value = student.phone;
    genderInput.value = student.gender;
    birthDateInput.value = student.birthDate;
    levelInput.value = student.level;
    departmentInput.value = student.department;
  }

  formSection.classList.remove("hidden");
  formSection.scrollIntoView({ behavior: "smooth", block: "start" });
  firstNameInput.focus();
}

function closeForm() {
  formSection.classList.add("hidden");
  editingId = null;
}

function validateStudent(student) {
  if (student.firstName === "" || student.lastName === "" || student.email === "" ||
      student.phone === "" || student.gender === "" || student.birthDate === "" ||
      student.level === "" || student.department === "") {
    return "Please fill in all the fields.";
  }

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(student.email)) {
    return "Please enter a valid email address (example: name@example.com).";
  }

  var phonePattern = /^[0-9+\s-]{8,15}$/;
  if (!phonePattern.test(student.phone)) {
    return "Please enter a valid phone number (8 to 15 digits).";
  }

  var today = new Date().toISOString().split("T")[0];
  if (student.birthDate > today) {
    return "The date of birth cannot be in the future.";
  }

  for (var i = 0; i < students.length; i++) {
    if (students[i].id === editingId) {
      continue;
    }
    if (students[i].id === student.id) {
      return "This student ID already exists.";
    }
    if (students[i].email.toLowerCase() === student.email.toLowerCase()) {
      return "This email is already used by another student.";
    }
  }

  return "";
}

function handleFormSubmit(event) {
  event.preventDefault();

  var student = {
    id: idInput.value,
    firstName: firstNameInput.value.trim(),
    lastName: lastNameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    gender: genderInput.value,
    birthDate: birthDateInput.value,
    level: levelInput.value,
    department: departmentInput.value
  };

  var error = validateStudent(student);
  if (error !== "") {
    showFormError(error);
    showToast(error, "error");
    return;
  }

  if (editingId === null) {
    students.push(student);
    newRowId = student.id;
    showToast("Student added successfully.", "success");
  } else {
    for (var i = 0; i < students.length; i++) {
      if (students[i].id === editingId) {
        students[i] = student;
      }
    }
    showToast("Student updated successfully.", "success");
  }

  saveStudents();
  refreshScreen();
  closeForm();
}

function deleteStudent(id) {
  var student = findStudent(id);
  if (student === null) {
    return;
  }

  var confirmed = confirm("Are you sure you want to delete " + student.firstName + " " + student.lastName + "?");
  if (!confirmed) {
    return;
  }

  var row = document.querySelector('tr[data-id="' + id + '"]');
  if (row) {
    row.classList.add("row-removing");
  }

  setTimeout(function () {
    students = students.filter(function (s) {
      return s.id !== id;
    });
    saveStudents();
    refreshScreen();
    showToast("Student deleted.", "success");
  }, 300);

  if (editingId === id) {
    closeForm();
  }
}

studentForm.addEventListener("submit", handleFormSubmit);
cancelBtn.addEventListener("click", closeForm);
addBtn.addEventListener("click", function () {
  openForm(null);
});

studentTable.addEventListener("click", function (event) {
  var button = event.target.closest("button");
  if (button === null) {
    return;
  }

  var id = button.getAttribute("data-id");
  var action = button.getAttribute("data-action");

  if (action === "edit") {
    openForm(findStudent(id));
  } else if (action === "delete") {
    deleteStudent(id);
  }
});

searchInput.addEventListener("input", displayStudents);
genderFilter.addEventListener("change", displayStudents);
levelFilter.addEventListener("change", displayStudents);
sortSelect.addEventListener("change", displayStudents);

clearBtn.addEventListener("click", function () {
  searchInput.value = "";
  genderFilter.value = "";
  levelFilter.value = "";
  sortSelect.value = "name-asc";
  displayStudents();
});

function setActiveLink(link) {
  var links = document.querySelectorAll(".nav-link");
  for (var i = 0; i < links.length; i++) {
    links[i].classList.remove("active");
  }
  link.classList.add("active");
  sidebar.classList.remove("open");
}

menuBtn.addEventListener("click", function () {
  sidebar.classList.toggle("open");
});

navDashboard.addEventListener("click", function (event) {
  event.preventDefault();
  setActiveLink(navDashboard);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

navStudents.addEventListener("click", function (event) {
  event.preventDefault();
  setActiveLink(navStudents);
  document.getElementById("studentsSection").scrollIntoView({ behavior: "smooth" });
});

navAdd.addEventListener("click", function (event) {
  event.preventDefault();
  setActiveLink(navAdd);
  openForm(null);
});

loadStudents();
refreshScreen();