const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COLLEGE_ID_PATTERN = /^[A-Za-z0-9-]{4,}$/;
const MIN_PASSWORD_LENGTH = 8;
const MIN_FEEDBACK_LENGTH = 10;
const MIN_COMPLAINT_SUBJECT_LENGTH = 5;
const MIN_COMPLAINT_DETAILS_LENGTH = 15;
const MIN_REPLY_LENGTH = 5;

const COMPLAINTS_STORAGE_KEY = "crestwood_college_complaints_v1";

const TEACHERS = [
  {
    id: "ananya-sharma",
    facultyId: "FAC-1001",
    email: "ananya.sharma@college.edu",
    name: "Dr. Ananya Sharma",
    subject: "Mathematics",
    avatar: "avatars/ananya-sharma.jpg",
    qualifications: ["Ph.D. Applied Mathematics", "M.Sc. Mathematics", "B.Ed."],
    experience: "14 years",
  },
  {
    id: "rajesh-nair",
    facultyId: "FAC-1002",
    email: "rajesh.nair@college.edu",
    name: "Prof. Rajesh Nair",
    subject: "Physics",
    avatar: "avatars/rajesh-nair.jpg",
    qualifications: ["Ph.D. Condensed Matter Physics", "M.Sc. Physics"],
    experience: "12 years",
  },
  {
    id: "priya-deshmukh",
    facultyId: "FAC-1003",
    email: "priya.deshmukh@college.edu",
    name: "Ms. Priya Deshmukh",
    subject: "Computer Science",
    avatar: "avatars/priya-deshmukh.svg",
    qualifications: ["M.Tech Computer Science", "B.E. Information Technology"],
    experience: "9 years",
  },
  {
    id: "vikram-kulkarni",
    facultyId: "FAC-1004",
    email: "vikram.kulkarni@college.edu",
    name: "Dr. Vikram Kulkarni",
    subject: "Chemistry",
    avatar: "avatars/vikram-kulkarni.svg",
    qualifications: ["Ph.D. Organic Chemistry", "M.Sc. Chemistry"],
    experience: "15 years",
  },
  {
    id: "arjun-menon",
    facultyId: "FAC-1005",
    email: "arjun.menon@college.edu",
    name: "Mr. Arjun Menon",
    subject: "English Literature",
    avatar: "avatars/arjun-menon.jpg",
    qualifications: ["M.A. English Literature", "B.Ed.", "CELTA Certified"],
    experience: "10 years",
  },
  {
    id: "meera-iyer",
    facultyId: "FAC-1006",
    email: "meera.iyer@college.edu",
    name: "Dr. Meera Iyer",
    subject: "Biology",
    avatar: "avatars/meera-iyer.svg",
    qualifications: ["Ph.D. Molecular Biology", "M.Sc. Biotechnology"],
    experience: "11 years",
  },
  {
    id: "kavita-rao",
    facultyId: "FAC-1007",
    email: "kavita.rao@college.edu",
    name: "Mrs. Kavita Rao",
    subject: "History & Civics",
    avatar: "avatars/kavita-rao.jpg",
    qualifications: ["M.A. Modern History", "M.Ed.", "PGDip Archival Studies"],
    experience: "13 years",
  },
  {
    id: "siddharth-verma",
    facultyId: "FAC-1008",
    email: "siddharth.verma@college.edu",
    name: "Mr. Siddharth Verma",
    subject: "Economics",
    avatar: "avatars/siddharth-verma.jpg",
    qualifications: ["M.Sc. Economics", "B.A. (Hons) Economics", "CFA Level II"],
    experience: "8 years",
  },
];

const INITIAL_STUDENT_HISTORY = [
  {
    title: "Enrolled in B.Tech CSE · Sem V (Section A)",
    meta: "Academic Term · Current Class",
  },
  {
    title: "Completed Semester IV with 9.1 SGPA",
    meta: "94% Attendance · Dean's Merit List",
  },
  {
    title: "Submitted Computer Science Capstone Proposal",
    meta: "Approved by Ms. Priya Deshmukh",
  },
  {
    title: "Completed Physics & Applied Math Lab Credits",
    meta: "Grade A+ · Sem IV Practicals",
  },
];

const ROLE_CONFIGS = {
  student: {
    label: "Student",
    defaultButtonText: "Sign in as Student",
    emailLabel: "College student email",
    passwordAriaName: "student password",
  },
  teacher: {
    label: "Teacher",
    defaultButtonText: "Sign in as Teacher",
    emailLabel: "College faculty email",
    passwordAriaName: "teacher password",
  },
};

function loadStoredComplaints() {
  try {
    const raw = window.localStorage.getItem(COMPLAINTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveComplaints() {
  try {
    window.localStorage.setItem(
      COMPLAINTS_STORAGE_KEY,
      JSON.stringify(complaints)
    );
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

const feedbackByTeacher = new Map();
const complaints = loadStoredComplaints();
const studentHistory = [...INITIAL_STUDENT_HISTORY];
let currentStudentEmail = "";
let currentTeacherId = "";

const authView = document.getElementById("auth-view");
const studentPortalView = document.getElementById("student-portal-view");
const studentDisplayName = document.getElementById("student-display-name");
const studentSessionEmail = document.getElementById("student-session-email");
const studentHistoryListEl = document.getElementById("student-history-list");
const signOutBtn = document.getElementById("sign-out-btn");
const portalTabs = Array.from(document.querySelectorAll(".portal-tab"));
const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));
const teacherSearchInput = document.getElementById("teacher-search");
const subjectFilterSelect = document.getElementById("subject-filter");
const teachersCountEl = document.getElementById("teachers-count");
const teachersListEl = document.getElementById("teachers-list");
const teachersEmptyEl = document.getElementById("teachers-empty");
const studentDemoBtn = document.getElementById("student-demo-btn");

const feedbackSection = document.getElementById("feedback-section");
const feedbackForm = document.getElementById("feedback-form");
const feedbackTeacherSelect = document.getElementById("feedback-teacher");
const feedbackRatingGroup = document.getElementById("feedback-rating-group");
const feedbackCommentsInput = document.getElementById("feedback-comments");
const feedbackTeacherError = document.getElementById("feedback-teacher-error");
const feedbackRatingError = document.getElementById("feedback-rating-error");
const feedbackCommentsError = document.getElementById("feedback-comments-error");
const feedbackStatus = document.getElementById("feedback-status");
const feedbackProgress = document.getElementById("feedback-progress");

const complaintForm = document.getElementById("complaint-form");
const complaintCategorySelect = document.getElementById("complaint-category");
const complaintTeacherSelect = document.getElementById("complaint-teacher");
const complaintSubjectInput = document.getElementById("complaint-subject");
const complaintDetailsInput = document.getElementById("complaint-details");
const complaintCategoryError = document.getElementById("complaint-category-error");
const complaintSubjectError = document.getElementById("complaint-subject-error");
const complaintDetailsError = document.getElementById("complaint-details-error");
const complaintStatus = document.getElementById("complaint-status");
const complaintsBadge = document.getElementById("complaints-badge");
const complaintsReplyBadge = document.getElementById("complaints-reply-badge");
const complaintsListEl = document.getElementById("complaints-list");
const complaintsEmptyEl = document.getElementById("complaints-empty");

const teacherProfileSelect = document.getElementById("teacher-profile-select");
const teacherDemoBtn = document.getElementById("teacher-demo-btn");
const teacherPortalView = document.getElementById("teacher-portal-view");
const teacherPortalAvatar = document.getElementById("teacher-portal-avatar");
const teacherPortalName = document.getElementById("teacher-portal-name");
const teacherPortalMeta = document.getElementById("teacher-portal-meta");
const teacherPortalQuals = document.getElementById("teacher-portal-quals");
const teacherPortalSwitcher = document.getElementById("teacher-portal-switcher");
const teacherSignOutBtn = document.getElementById("teacher-sign-out-btn");
const teacherInboxCount = document.getElementById("teacher-inbox-count");
const teacherComplaintsListEl = document.getElementById("teacher-complaints-list");
const teacherComplaintsEmptyEl = document.getElementById("teacher-complaints-empty");

function setControlError(controlEl, errorEl, message) {
  if (message) {
    controlEl.classList.add("invalid");
    controlEl.setAttribute("aria-invalid", "true");
    errorEl.textContent = message;
    errorEl.hidden = false;
    return false;
  }

  controlEl.classList.remove("invalid");
  controlEl.removeAttribute("aria-invalid");
  errorEl.textContent = "";
  errorEl.hidden = true;
  return true;
}

function setStatusBanner(statusEl, type, message) {
  if (!message) {
    statusEl.hidden = true;
    statusEl.textContent = "";
    statusEl.className = "form-status";
    return;
  }
  statusEl.className = `form-status ${type}`;
  statusEl.textContent = message;
  statusEl.hidden = false;
}

function validateAuthField(input, roleConfig) {
  const value = input.value;
  const trimmed = value.trim();

  if (input.name === "facultyId" || input.name === "rollNumber") {
    const fieldLabel =
      input.name === "rollNumber" ? "College Roll No." : "Faculty ID";
    if (!trimmed) {
      return `${fieldLabel} is required.`;
    }
    if (!COLLEGE_ID_PATTERN.test(trimmed)) {
      return `${fieldLabel} must be at least 4 characters (letters, numbers, or -).`;
    }
    return "";
  }

  if (input.name === "email") {
    if (!trimmed) {
      return `${roleConfig.emailLabel} is required.`;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      return "Please enter a valid email address.";
    }
    return "";
  }

  if (input.name === "password") {
    if (!value) {
      return "Password is required.";
    }
    if (value.length < MIN_PASSWORD_LENGTH) {
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    return "";
  }

  return "";
}

function appendTeacherOptions(selectEl) {
  TEACHERS.forEach((teacher) => {
    const option = document.createElement("option");
    option.value = teacher.id;
    option.textContent = `${teacher.name} — ${teacher.subject}`;
    selectEl.appendChild(option);
  });
}

function populateTeacherDropdowns() {
  const subjects = [...new Set(TEACHERS.map((teacher) => teacher.subject))].sort();
  subjects.forEach((subject) => {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    subjectFilterSelect.appendChild(option);
  });

  appendTeacherOptions(feedbackTeacherSelect);
  appendTeacherOptions(complaintTeacherSelect);
  appendTeacherOptions(teacherProfileSelect);
  appendTeacherOptions(teacherPortalSwitcher);
}

function switchPortalTab(targetTabName) {
  portalTabs.forEach((tab) => {
    const isSelected = tab.dataset.tab === targetTabName;
    tab.classList.toggle("is-active", isSelected);
    tab.setAttribute("aria-selected", String(isSelected));
  });

  tabPanels.forEach((panel) => {
    panel.hidden = panel.id !== `panel-${targetTabName}`;
  });
}

function updateFeedbackProgress() {
  feedbackProgress.textContent = `${feedbackByTeacher.size} of ${TEACHERS.length} teachers reviewed`;
}

function selectTeacherForFeedback(teacherId) {
  switchPortalTab("teachers");
  feedbackTeacherSelect.value = teacherId;
  setControlError(feedbackTeacherSelect, feedbackTeacherError, "");
  setStatusBanner(feedbackStatus, "", "");

  const existingFeedback = feedbackByTeacher.get(teacherId);
  if (existingFeedback) {
    const ratingRadio = feedbackForm.querySelector(
      `input[name="rating"][value="${existingFeedback.rating}"]`
    );
    if (ratingRadio) {
      ratingRadio.checked = true;
    }
    feedbackCommentsInput.value = existingFeedback.comments;
  } else {
    feedbackForm
      .querySelectorAll('input[name="rating"]')
      .forEach((radio) => {
        radio.checked = false;
      });
    feedbackCommentsInput.value = "";
  }

  setControlError(feedbackRatingGroup, feedbackRatingError, "");
  setControlError(feedbackCommentsInput, feedbackCommentsError, "");
  feedbackSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
  feedbackCommentsInput.focus();
}

function formatStudentName(email) {
  const localPart = email.split("@")[0] || "Student";
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function renderStudentHistory() {
  const items = studentHistory.map((entry) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const title = document.createElement("p");
    title.className = "history-item-title";
    title.textContent = entry.title;

    const meta = document.createElement("p");
    meta.className = "history-item-meta";
    meta.textContent = entry.meta;

    li.append(title, meta);
    return li;
  });

  studentHistoryListEl.replaceChildren(...items);
}

function addStudentHistoryEntry(title, meta) {
  studentHistory.unshift({ title, meta });
  if (studentHistory.length > 8) {
    studentHistory.pop();
  }
  renderStudentHistory();
}

function createTeacherCard(teacher) {
  const card = document.createElement("article");
  card.className = "teacher-card";

  const head = document.createElement("div");
  head.className = "teacher-card-head";

  const identity = document.createElement("div");
  identity.className = "teacher-identity";

  const avatar = document.createElement("img");
  avatar.className = "teacher-avatar";
  avatar.src = teacher.avatar;
  avatar.alt = `${teacher.name} portrait`;

  const name = document.createElement("h2");
  name.className = "teacher-name";
  name.textContent = teacher.name;

  identity.append(avatar, name);

  const subjectPill = document.createElement("span");
  subjectPill.className = "subject-pill";
  subjectPill.textContent = teacher.subject;

  head.append(identity, subjectPill);

  const subjectMeta = document.createElement("p");
  subjectMeta.className = "teacher-meta";
  const subjectLabel = document.createElement("strong");
  subjectLabel.textContent = "Teaches: ";
  subjectMeta.append(subjectLabel, `${teacher.subject} (${teacher.experience} experience)`);

  const qualLabel = document.createElement("p");
  qualLabel.className = "teacher-meta";
  const qualHeading = document.createElement("strong");
  qualHeading.textContent = "Qualifications:";
  qualLabel.appendChild(qualHeading);

  const qualList = document.createElement("ul");
  qualList.className = "qual-list";
  teacher.qualifications.forEach((qualification) => {
    const item = document.createElement("li");
    item.className = "qual-chip";
    item.textContent = qualification;
    qualList.appendChild(item);
  });

  card.append(head, subjectMeta, qualLabel, qualList);

  const submitted = feedbackByTeacher.get(teacher.id);
  if (submitted) {
    const summary = document.createElement("div");
    summary.className = "teacher-feedback-summary";

    const ratingLine = document.createElement("div");
    ratingLine.className = "teacher-feedback-rating";
    ratingLine.textContent = `Your rating: ${submitted.rating}/5 ★`;

    const commentLine = document.createElement("p");
    commentLine.className = "teacher-feedback-comment";
    commentLine.textContent = submitted.comments;

    summary.append(ratingLine, commentLine);
    card.appendChild(summary);
  }

  const feedbackBtn = document.createElement("button");
  feedbackBtn.type = "button";
  feedbackBtn.className = "card-feedback-btn";
  feedbackBtn.textContent = submitted ? "Update Feedback" : "Give Feedback";
  feedbackBtn.addEventListener("click", () => {
    selectTeacherForFeedback(teacher.id);
  });

  card.appendChild(feedbackBtn);
  return card;
}

function renderTeachersDirectory() {
  const query = teacherSearchInput.value.trim().toLowerCase();
  const selectedSubject = subjectFilterSelect.value;

  const filtered = TEACHERS.filter((teacher) => {
    const matchesSubject =
      selectedSubject === "all" || teacher.subject === selectedSubject;
    if (!matchesSubject) return false;
    if (!query) return true;

    const haystack = [
      teacher.name,
      teacher.subject,
      ...teacher.qualifications,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });

  teachersListEl.replaceChildren(...filtered.map(createTeacherCard));
  teachersEmptyEl.hidden = filtered.length > 0;
  teachersCountEl.textContent = `Showing ${filtered.length} of ${TEACHERS.length} teachers`;
}

function createComplaintCard(complaint) {
  const item = document.createElement("article");
  item.className = "complaint-item";

  const head = document.createElement("div");
  head.className = "complaint-item-head";

  const ticket = document.createElement("span");
  ticket.className = "complaint-ticket";
  ticket.textContent = complaint.ticketId;

  const badges = document.createElement("div");
  badges.className = "complaint-badges";

  const categoryPill = document.createElement("span");
  categoryPill.className = "complaint-category-pill";
  categoryPill.textContent = complaint.category;

  const statusPill = document.createElement("span");
  statusPill.className = "complaint-status-pill";
  statusPill.textContent = complaint.status;

  badges.append(categoryPill, statusPill);
  head.append(ticket, badges);

  const subject = document.createElement("h3");
  subject.className = "complaint-subject";
  subject.textContent = complaint.subject;

  const details = document.createElement("p");
  details.className = "complaint-details";
  details.textContent = complaint.details;

  const metaParts = [
    complaint.teacherLabel
      ? `Sent to: ${complaint.teacherLabel} (your identity hidden)`
      : "General Campus Complaint",
    `Time: ${complaint.submittedAt}`,
  ];

  const meta = document.createElement("p");
  meta.className = "complaint-meta";
  meta.textContent = metaParts.join(" · ");

  item.append(head, subject, details, meta);

  if (complaint.teacherReply) {
    const replyBox = document.createElement("div");
    replyBox.className = "reply-box";

    const replyHead = document.createElement("p");
    replyHead.className = "reply-box-head";
    replyHead.textContent = `Reply from ${complaint.repliedBy || "Teacher"} · ${complaint.repliedAt || "Just now"}`;

    const replyBody = document.createElement("p");
    replyBody.className = "reply-box-text";
    replyBody.textContent = complaint.teacherReply;

    replyBox.append(replyHead, replyBody);
    item.appendChild(replyBox);
  }

  return item;
}

/**
 * Strips any student-identifying data before exposing a complaint in the Teacher Portal.
 */
function toAnonymousTeacherComplaint(complaint) {
  return {
    ticketId: complaint.ticketId,
    category: complaint.category,
    teacherId: complaint.teacherId,
    subject: complaint.subject,
    details: complaint.details,
    status: complaint.status,
    submittedAt: complaint.submittedAt,
    teacherReply: complaint.teacherReply || "",
    repliedAt: complaint.repliedAt || "",
    repliedBy: complaint.repliedBy || "",
  };
}

function createTeacherComplaintCard(anonymousComplaint) {
  const item = document.createElement("article");
  item.className = "complaint-item";

  const head = document.createElement("div");
  head.className = "complaint-item-head";

  const ticket = document.createElement("span");
  ticket.className = "complaint-ticket";
  ticket.textContent = anonymousComplaint.ticketId;

  const badges = document.createElement("div");
  badges.className = "complaint-badges";

  const anonPill = document.createElement("span");
  anonPill.className = "anonymous-pill";
  anonPill.textContent = "From: Anonymous Student (Name hidden)";

  const categoryPill = document.createElement("span");
  categoryPill.className = "complaint-category-pill";
  categoryPill.textContent = anonymousComplaint.category;

  const statusPill = document.createElement("span");
  statusPill.className = "complaint-status-pill";
  statusPill.textContent = anonymousComplaint.status;

  badges.append(anonPill, categoryPill, statusPill);
  head.append(ticket, badges);

  const subject = document.createElement("h3");
  subject.className = "complaint-subject";
  subject.textContent = anonymousComplaint.subject;

  const details = document.createElement("p");
  details.className = "complaint-details";
  details.textContent = anonymousComplaint.details;

  const footer = document.createElement("div");
  footer.className = "complaint-footer";

  const meta = document.createElement("p");
  meta.className = "complaint-meta";
  meta.textContent = `Received at ${anonymousComplaint.submittedAt} · Student identity protected`;

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "review-toggle-btn";
  const isReviewed =
    anonymousComplaint.status === "Reviewed" ||
    anonymousComplaint.status === "Replied";
  toggleBtn.textContent =
    anonymousComplaint.status === "Replied"
      ? "Replied"
      : isReviewed
      ? "Marked Reviewed"
      : "Mark as Reviewed";
  toggleBtn.disabled = anonymousComplaint.status === "Replied";
  toggleBtn.addEventListener("click", () => {
    const target = complaints.find(
      (entry) => entry.ticketId === anonymousComplaint.ticketId
    );
    if (!target || target.status === "Replied") return;
    target.status = target.status === "Reviewed" ? "Submitted" : "Reviewed";
    saveComplaints();
    renderTeacherInbox();
    renderComplaintsList();
  });

  footer.append(meta, toggleBtn);
  item.append(head, subject, details, footer);

  if (anonymousComplaint.teacherReply) {
    const replyBox = document.createElement("div");
    replyBox.className = "reply-box";

    const replyHead = document.createElement("p");
    replyHead.className = "reply-box-head";
    replyHead.textContent = `Your reply sent to reporting student · ${anonymousComplaint.repliedAt}`;

    const replyBody = document.createElement("p");
    replyBody.className = "reply-box-text";
    replyBody.textContent = anonymousComplaint.teacherReply;

    replyBox.append(replyHead, replyBody);
    item.appendChild(replyBox);
  }

  const replyForm = document.createElement("form");
  replyForm.className = "teacher-reply-form";
  replyForm.noValidate = true;

  const replyInputId = `reply-input-${anonymousComplaint.ticketId}`;
  const replyErrorId = `reply-error-${anonymousComplaint.ticketId}`;

  const replyLabel = document.createElement("label");
  replyLabel.setAttribute("for", replyInputId);
  replyLabel.textContent = anonymousComplaint.teacherReply
    ? "Update reply to reporting student"
    : "Reply to reporting student (delivered privately without revealing their identity)";

  const replyTextarea = document.createElement("textarea");
  replyTextarea.id = replyInputId;
  replyTextarea.placeholder = "Write your response to the student...";
  replyTextarea.value = anonymousComplaint.teacherReply || "";
  replyTextarea.setAttribute("aria-describedby", replyErrorId);

  const replyError = document.createElement("p");
  replyError.id = replyErrorId;
  replyError.className = "field-error";
  replyError.setAttribute("role", "alert");
  replyError.hidden = true;

  const replyActions = document.createElement("div");
  replyActions.className = "reply-actions";

  const sendReplyBtn = document.createElement("button");
  sendReplyBtn.type = "submit";
  sendReplyBtn.className = "reply-submit-btn";
  sendReplyBtn.textContent = anonymousComplaint.teacherReply
    ? "Update Reply"
    : "Send Reply";

  replyActions.appendChild(sendReplyBtn);
  replyForm.append(replyLabel, replyTextarea, replyError, replyActions);

  replyTextarea.addEventListener("input", () => {
    if (replyTextarea.classList.contains("invalid")) {
      const text = replyTextarea.value.trim();
      setControlError(
        replyTextarea,
        replyError,
        text.length < MIN_REPLY_LENGTH
          ? `Reply must be at least ${MIN_REPLY_LENGTH} characters.`
          : ""
      );
    }
  });

  replyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const replyText = replyTextarea.value.trim();
    if (!replyText) {
      setControlError(replyTextarea, replyError, "Please write a reply message.");
      replyTextarea.focus();
      return;
    }
    if (replyText.length < MIN_REPLY_LENGTH) {
      setControlError(
        replyTextarea,
        replyError,
        `Reply must be at least ${MIN_REPLY_LENGTH} characters.`
      );
      replyTextarea.focus();
      return;
    }

    const target = complaints.find(
      (entry) => entry.ticketId === anonymousComplaint.ticketId
    );
    const activeTeacher = TEACHERS.find(
      (teacher) => teacher.id === currentTeacherId
    );
    if (!target || !activeTeacher) return;

    target.teacherReply = replyText;
    target.repliedBy = `${activeTeacher.name} (${activeTeacher.subject})`;
    target.repliedAt = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    target.status = "Replied";

    saveComplaints();
    renderTeacherInbox();
    renderComplaintsList();
  });

  item.appendChild(replyForm);
  return item;
}

function renderTeacherInbox() {
  const teacherComplaints = complaints
    .filter((entry) => entry.teacherId === currentTeacherId)
    .map(toAnonymousTeacherComplaint);

  teacherInboxCount.textContent = `${teacherComplaints.length} complaint${teacherComplaints.length === 1 ? "" : "s"}`;
  teacherComplaintsListEl.replaceChildren(
    ...teacherComplaints.map(createTeacherComplaintCard)
  );
  teacherComplaintsEmptyEl.hidden = teacherComplaints.length > 0;
}

function resolveTeacherForLogin(facultyId, email) {
  const normalizedId = facultyId.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();
  const matched = TEACHERS.find(
    (teacher) =>
      teacher.facultyId.toLowerCase() === normalizedId ||
      teacher.email.toLowerCase() === normalizedEmail
  );
  if (matched) return matched;

  const latestComplaintWithTeacher = complaints.find((entry) => entry.teacherId);
  if (latestComplaintWithTeacher) {
    const recipient = TEACHERS.find(
      (teacher) => teacher.id === latestComplaintWithTeacher.teacherId
    );
    if (recipient) return recipient;
  }

  return TEACHERS[0];
}

function openTeacherPortal(teacher) {
  currentTeacherId = teacher.id;
  teacherPortalAvatar.src = teacher.avatar;
  teacherPortalAvatar.alt = `${teacher.name} portrait`;
  teacherPortalName.textContent = teacher.name;
  teacherPortalMeta.textContent = `${teacher.facultyId} · ${teacher.subject} · ${teacher.email}`;
  teacherPortalSwitcher.value = teacher.id;

  const chips = teacher.qualifications.map((qual) => {
    const chip = document.createElement("span");
    chip.className = "class-chip";
    chip.textContent = qual;
    return chip;
  });
  teacherPortalQuals.replaceChildren(...chips);

  renderTeacherInbox();
  authView.hidden = true;
  studentPortalView.hidden = true;
  teacherPortalView.hidden = false;
}

function closeTeacherPortal() {
  currentTeacherId = "";
  teacherPortalView.hidden = true;
  authView.hidden = false;
  const teacherForm = document.getElementById("teacher-form");
  teacherForm.reset();
  setStatusBanner(document.getElementById("teacher-status"), "", "");
}

function getStudentComplaints() {
  if (!currentStudentEmail) return [];
  const normalized = currentStudentEmail.toLowerCase();
  return complaints.filter(
    (entry) => (entry.submittedBy || "").toLowerCase() === normalized
  );
}

function renderComplaintsList() {
  const studentComplaints = getStudentComplaints();
  const repliedCount = studentComplaints.filter(
    (entry) => Boolean(entry.teacherReply)
  ).length;

  complaintsBadge.textContent = String(studentComplaints.length);
  complaintsReplyBadge.hidden = repliedCount === 0;
  complaintsReplyBadge.textContent = `${repliedCount} ${repliedCount === 1 ? "reply" : "replies"}`;

  complaintsListEl.replaceChildren(...studentComplaints.map(createComplaintCard));
  complaintsEmptyEl.hidden = studentComplaints.length > 0;
}

function resetFeedbackForm() {
  feedbackForm.reset();
  setStatusBanner(feedbackStatus, "", "");
  setControlError(feedbackTeacherSelect, feedbackTeacherError, "");
  setControlError(feedbackRatingGroup, feedbackRatingError, "");
  setControlError(feedbackCommentsInput, feedbackCommentsError, "");
}

function resetComplaintForm() {
  complaintForm.reset();
  setStatusBanner(complaintStatus, "", "");
  setControlError(complaintCategorySelect, complaintCategoryError, "");
  setControlError(complaintSubjectInput, complaintSubjectError, "");
  setControlError(complaintDetailsInput, complaintDetailsError, "");
}

function openStudentPortal(identity, email) {
  currentStudentEmail = email;
  studentDisplayName.textContent = formatStudentName(email);
  studentSessionEmail.textContent = identity;
  teacherSearchInput.value = "";
  subjectFilterSelect.value = "all";
  switchPortalTab("teachers");
  resetFeedbackForm();
  resetComplaintForm();
  const repliedEntries = getStudentComplaints().filter(
    (entry) => Boolean(entry.teacherReply)
  );
  repliedEntries.forEach((entry) => {
    const title = `Reply received on ${entry.ticketId} from ${entry.repliedBy}`;
    if (!studentHistory.some((item) => item.title === title)) {
      addStudentHistoryEntry(title, entry.teacherReply);
    }
  });
  addStudentHistoryEntry(
    "Signed in to Student Portal",
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );
  updateFeedbackProgress();
  renderTeachersDirectory();
  renderComplaintsList();
  authView.hidden = true;
  studentPortalView.hidden = false;
}

function closeStudentPortal() {
  currentStudentEmail = "";
  studentPortalView.hidden = true;
  authView.hidden = false;
  const studentForm = document.getElementById("student-form");
  studentForm.reset();
  setStatusBanner(document.getElementById("student-status"), "", "");
}

function initLoginForm(form) {
  const role = form.dataset.role;
  const roleConfig = ROLE_CONFIGS[role];
  if (!roleConfig) return;

  const statusEl = document.getElementById(`${role}-status`);
  const submitBtn = form.querySelector(".submit-btn");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const passwordInput = form.querySelector('input[name="password"]');
  const toggleBtn = form.querySelector(".toggle-password");
  const iconEye = toggleBtn.querySelector(".icon-eye");
  const iconEyeOff = toggleBtn.querySelector(".icon-eye-off");

  const fields = Array.from(form.querySelectorAll("input")).map((input) => ({
    input,
    errorEl: document.getElementById(input.getAttribute("aria-describedby")),
    touched: false,
  }));

  toggleBtn.addEventListener("click", () => {
    const isCurrentlyHidden = passwordInput.type === "password";
    passwordInput.type = isCurrentlyHidden ? "text" : "password";
    toggleBtn.setAttribute("aria-pressed", String(isCurrentlyHidden));
    toggleBtn.setAttribute(
      "aria-label",
      `${isCurrentlyHidden ? "Hide" : "Show"} ${roleConfig.passwordAriaName}`
    );
    iconEye.hidden = isCurrentlyHidden;
    iconEyeOff.hidden = !isCurrentlyHidden;
  });

  fields.forEach((field) => {
    field.input.addEventListener("blur", () => {
      field.touched = true;
      const message = validateAuthField(field.input, roleConfig);
      setControlError(field.input, field.errorEl, message);
    });

    field.input.addEventListener("input", () => {
      setStatusBanner(statusEl, "", "");
      if (field.touched) {
        const message = validateAuthField(field.input, roleConfig);
        setControlError(field.input, field.errorEl, message);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    setStatusBanner(statusEl, "", "");

    let firstInvalidInput = null;
    fields.forEach((field) => {
      field.touched = true;
      const message = validateAuthField(field.input, roleConfig);
      const isValid = setControlError(field.input, field.errorEl, message);
      if (!isValid && !firstInvalidInput) {
        firstInvalidInput = field.input;
      }
    });

    if (firstInvalidInput) {
      firstInvalidInput.focus();
      return;
    }

    const emailValue = form.querySelector('input[name="email"]').value.trim();
    const idInput = form.querySelector(
      'input[name="facultyId"], input[name="rollNumber"]'
    );
    const identitySummary = idInput
      ? `${idInput.value.trim()} (${emailValue})`
      : emailValue;

    submitBtn.disabled = true;
    submitLabel.textContent = "Signing in...";

    // Replace this simulated check with your role-specific authentication API call.
    window.setTimeout(() => {
      submitBtn.disabled = false;
      submitLabel.textContent = roleConfig.defaultButtonText;

      if (role === "student") {
        openStudentPortal(identitySummary, emailValue);
        return;
      }

      const teacher = resolveTeacherForLogin(
        idInput ? idInput.value : "",
        emailValue
      );
      openTeacherPortal(teacher);
    }, 350);
  });
}

function initFeedbackForm() {
  feedbackTeacherSelect.addEventListener("change", () => {
    setStatusBanner(feedbackStatus, "", "");
    if (feedbackTeacherSelect.value) {
      selectTeacherForFeedback(feedbackTeacherSelect.value);
    } else {
      setControlError(feedbackTeacherSelect, feedbackTeacherError, "");
    }
  });

  feedbackRatingGroup.addEventListener("change", () => {
    setStatusBanner(feedbackStatus, "", "");
    setControlError(feedbackRatingGroup, feedbackRatingError, "");
  });

  feedbackCommentsInput.addEventListener("input", () => {
    setStatusBanner(feedbackStatus, "", "");
    if (feedbackCommentsInput.classList.contains("invalid")) {
      const text = feedbackCommentsInput.value.trim();
      const message =
        text.length < MIN_FEEDBACK_LENGTH
          ? `Please write at least ${MIN_FEEDBACK_LENGTH} characters.`
          : "";
      setControlError(feedbackCommentsInput, feedbackCommentsError, message);
    }
  });

  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    setStatusBanner(feedbackStatus, "", "");

    const teacherId = feedbackTeacherSelect.value;
    const selectedRating = feedbackForm.querySelector('input[name="rating"]:checked');
    const comments = feedbackCommentsInput.value.trim();

    const isTeacherValid = setControlError(
      feedbackTeacherSelect,
      feedbackTeacherError,
      teacherId ? "" : "Please select a teacher."
    );
    const isRatingValid = setControlError(
      feedbackRatingGroup,
      feedbackRatingError,
      selectedRating ? "" : "Please choose a rating from 1 to 5 stars."
    );
    let commentsMessage = "";
    if (!comments) {
      commentsMessage = "Feedback comments are required.";
    } else if (comments.length < MIN_FEEDBACK_LENGTH) {
      commentsMessage = `Please write at least ${MIN_FEEDBACK_LENGTH} characters.`;
    }
    const isCommentsValid = setControlError(
      feedbackCommentsInput,
      feedbackCommentsError,
      commentsMessage
    );

    if (!isTeacherValid) {
      feedbackTeacherSelect.focus();
      return;
    }
    if (!isRatingValid) {
      feedbackRatingGroup.querySelector("input").focus();
      return;
    }
    if (!isCommentsValid) {
      feedbackCommentsInput.focus();
      return;
    }

    const teacher = TEACHERS.find((item) => item.id === teacherId);
    if (!teacher) return;

    const isUpdate = feedbackByTeacher.has(teacherId);
    feedbackByTeacher.set(teacherId, {
      rating: Number(selectedRating.value),
      comments,
    });

    updateFeedbackProgress();
    renderTeachersDirectory();
    addStudentHistoryEntry(
      `${isUpdate ? "Updated" : "Submitted"} feedback for ${teacher.name}`,
      `${selectedRating.value}/5 ★ · ${teacher.subject}`
    );
    resetFeedbackForm();

    setStatusBanner(
      feedbackStatus,
      "success",
      `Feedback ${isUpdate ? "updated" : "submitted"} for ${teacher.name} (${teacher.subject}).`
    );
  });
}

function initComplaintForm() {
  complaintCategorySelect.addEventListener("change", () => {
    setStatusBanner(complaintStatus, "", "");
    if (complaintCategorySelect.value) {
      setControlError(complaintCategorySelect, complaintCategoryError, "");
    }
  });

  complaintSubjectInput.addEventListener("input", () => {
    setStatusBanner(complaintStatus, "", "");
    if (complaintSubjectInput.classList.contains("invalid")) {
      const value = complaintSubjectInput.value.trim();
      const message =
        value.length < MIN_COMPLAINT_SUBJECT_LENGTH
          ? `Subject must be at least ${MIN_COMPLAINT_SUBJECT_LENGTH} characters.`
          : "";
      setControlError(complaintSubjectInput, complaintSubjectError, message);
    }
  });

  complaintDetailsInput.addEventListener("input", () => {
    setStatusBanner(complaintStatus, "", "");
    if (complaintDetailsInput.classList.contains("invalid")) {
      const value = complaintDetailsInput.value.trim();
      const message =
        value.length < MIN_COMPLAINT_DETAILS_LENGTH
          ? `Please provide at least ${MIN_COMPLAINT_DETAILS_LENGTH} characters.`
          : "";
      setControlError(complaintDetailsInput, complaintDetailsError, message);
    }
  });

  complaintForm.addEventListener("submit", (event) => {
    event.preventDefault();
    setStatusBanner(complaintStatus, "", "");

    const category = complaintCategorySelect.value;
    const teacherId = complaintTeacherSelect.value;
    const subject = complaintSubjectInput.value.trim();
    const details = complaintDetailsInput.value.trim();

    const isCategoryValid = setControlError(
      complaintCategorySelect,
      complaintCategoryError,
      category ? "" : "Please select a complaint category."
    );

    let subjectMessage = "";
    if (!subject) {
      subjectMessage = "Complaint subject is required.";
    } else if (subject.length < MIN_COMPLAINT_SUBJECT_LENGTH) {
      subjectMessage = `Subject must be at least ${MIN_COMPLAINT_SUBJECT_LENGTH} characters.`;
    }
    const isSubjectValid = setControlError(
      complaintSubjectInput,
      complaintSubjectError,
      subjectMessage
    );

    let detailsMessage = "";
    if (!details) {
      detailsMessage = "Complaint details are required.";
    } else if (details.length < MIN_COMPLAINT_DETAILS_LENGTH) {
      detailsMessage = `Please provide at least ${MIN_COMPLAINT_DETAILS_LENGTH} characters.`;
    }
    const isDetailsValid = setControlError(
      complaintDetailsInput,
      complaintDetailsError,
      detailsMessage
    );

    if (!isCategoryValid) {
      complaintCategorySelect.focus();
      return;
    }
    if (!isSubjectValid) {
      complaintSubjectInput.focus();
      return;
    }
    if (!isDetailsValid) {
      complaintDetailsInput.focus();
      return;
    }

    const relatedTeacher = TEACHERS.find((item) => item.id === teacherId);
    const ticketId = `CMP-${1001 + complaints.length}`;

    complaints.unshift({
      ticketId,
      category,
      teacherId: relatedTeacher ? relatedTeacher.id : "",
      teacherLabel: relatedTeacher
        ? `${relatedTeacher.name} (${relatedTeacher.subject})`
        : "",
      subject,
      details,
      submittedBy: currentStudentEmail,
      teacherReply: "",
      repliedBy: "",
      repliedAt: "",
      status: "Submitted",
      submittedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });

    saveComplaints();
    renderComplaintsList();
    addStudentHistoryEntry(
      relatedTeacher
        ? `Sent anonymous complaint ${ticketId} to ${relatedTeacher.name}`
        : `Filed complaint ${ticketId} (${category})`,
      subject
    );
    resetComplaintForm();

    setStatusBanner(
      complaintStatus,
      "success",
      relatedTeacher
        ? `Complaint ${ticketId} sent anonymously to ${relatedTeacher.name} (${relatedTeacher.subject}). Your name and ID are hidden.`
        : `Complaint ${ticketId} submitted under ${category}.`
    );
  });
}

populateTeacherDropdowns();
document.querySelectorAll(".login-form").forEach(initLoginForm);
initFeedbackForm();
initComplaintForm();

portalTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    switchPortalTab(tab.dataset.tab);
  });
});

teacherSearchInput.addEventListener("input", renderTeachersDirectory);
subjectFilterSelect.addEventListener("change", renderTeachersDirectory);
signOutBtn.addEventListener("click", closeStudentPortal);
teacherSignOutBtn.addEventListener("click", closeTeacherPortal);

teacherProfileSelect.addEventListener("change", () => {
  const selected = TEACHERS.find(
    (teacher) => teacher.id === teacherProfileSelect.value
  );
  if (!selected) return;
  document.getElementById("teacher-id").value = selected.facultyId;
  document.getElementById("teacher-email").value = selected.email;
});

teacherPortalSwitcher.addEventListener("change", () => {
  const selected = TEACHERS.find(
    (teacher) => teacher.id === teacherPortalSwitcher.value
  );
  if (selected) {
    openTeacherPortal(selected);
  }
});

studentDemoBtn.addEventListener("click", () => {
  document.getElementById("student-roll").value = "CLG-2026-104";
  document.getElementById("student-email").value = "alex.student@college.edu";
  document.getElementById("student-password").value = "Student@2026";
  document.getElementById("student-form").requestSubmit();
});

teacherDemoBtn.addEventListener("click", () => {
  const targetTeacher = resolveTeacherForLogin(
    document.getElementById("teacher-id").value,
    document.getElementById("teacher-email").value
  );
  document.getElementById("teacher-id").value = targetTeacher.facultyId;
  document.getElementById("teacher-email").value = targetTeacher.email;
  document.getElementById("teacher-password").value = "Faculty@2026";
  document.getElementById("teacher-form").requestSubmit();
});
