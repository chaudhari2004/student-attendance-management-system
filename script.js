
// ============================================
// STUDENT ATTENDANCE MANAGEMENT SYSTEM
// ============================================


// ============================================
// 1. GET HTML ELEMENTS
// ============================================

const studentForm = document.getElementById("studentForm");

const studentName = document.getElementById("studentName");
const rollNumber = document.getElementById("rollNumber");
const studentClass = document.getElementById("studentClass");

const editStudentId = document.getElementById("editStudentId");

const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");
const formMode = document.getElementById("formMode");

const studentTableBody = document.getElementById("studentTableBody");

const totalStudents = document.getElementById("totalStudents");
const presentCount = document.getElementById("presentCount");
const absentCount = document.getElementById("absentCount");
const attendancePercentage = document.getElementById("attendancePercentage");

const searchInput = document.getElementById("searchInput");
const filterAttendance = document.getElementById("filterAttendance");

const attendanceDate = document.getElementById("attendanceDate");

const emptyMessage = document.getElementById("emptyMessage");

const downloadCSVBtn = document.getElementById("downloadCSV");
const downloadPDFBtn = document.getElementById("downloadPDF");

const markAllPresentBtn = document.getElementById("markAllPresent");

const historySection = document.getElementById("historySection");
const historyStudentName = document.getElementById("historyStudentName");
const historyTableBody = document.getElementById("historyTableBody");
const closeHistoryBtn = document.getElementById("closeHistory");


// ============================================
// 2. APPLICATION DATA
// ============================================

const STORAGE_KEY = "studentAttendanceData";

let students = [];


// ============================================
// 3. DATE FUNCTIONS
// ============================================

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function formatDate(date) {

    if (!date) return "";

    const parts = date.split("-");

    return `${parts[2]}-${parts[1]}-${parts[0]}`;

}


// Set default date

attendanceDate.value = getTodayDate();


// ============================================
// 4. LOAD DATA FROM LOCAL STORAGE
// ============================================

function loadStudents() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        students = savedData ? JSON.parse(savedData) : [];

        if (!Array.isArray(students)) {
            students = [];
        }

        // Validate records before using them

        students = students.filter(function(student) {

            return student &&
                typeof student.id === "string" &&
                typeof student.name === "string" &&
                typeof student.roll === "string" &&
                typeof student.studentClass === "string" &&
                student.attendance &&
                typeof student.attendance === "object" &&
                !Array.isArray(student.attendance);

        });

    } catch (error) {

        console.error("Error loading data:", error);

        students = [];

    }

}


// ============================================
// 5. SAVE DATA TO LOCAL STORAGE
// ============================================

function saveStudents() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(students)
        );

    } catch (error) {

        alert("Unable to save data. Browser storage may be full.");

        console.error(error);

    }

}


// ============================================
// 6. GENERATE UNIQUE ID
// ============================================

function generateId() {

    return Date.now().toString() +
        Math.random().toString(36).substring(2, 9);

}


// ============================================
// 7. HTML ESCAPING
// ============================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(char) {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return entities[char];

    });

}


// ============================================
// 8. ADD / UPDATE STUDENT
// ============================================

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = studentName.value.trim();

    const roll = rollNumber.value.trim();

    const department = studentClass.value.trim();


    // Validation

    if (!name || !roll || !department) {

        alert("Please fill all fields!");

        return;

    }


    // Duplicate roll number validation

    const duplicate = students.some(function(student) {

        return student.roll.toLowerCase() === roll.toLowerCase()
            && student.id !== editStudentId.value;

    });


    if (duplicate) {

        alert("Roll number already exists!");

        return;

    }


    // Update existing student

    if (editStudentId.value) {

        const student = students.find(function(item) {

            return item.id === editStudentId.value;

        });


        if (!student) {

            alert("Student not found!");

            return;

        }


        student.name = name;

        student.roll = roll;

        student.studentClass = department;


        alert("Student updated successfully!");

    }


    // Add new student

    else {

        const newStudent = {

            id: generateId(),

            name: name,

            roll: roll,

            studentClass: department,

            attendance: {}

        };


        students.push(newStudent);


        alert("Student added successfully!");

    }


    saveStudents();

    renderStudents();

    resetForm();

});


// ============================================
// 9. RESET FORM
// ============================================

function resetForm() {

    studentForm.reset();

    editStudentId.value = "";

    submitBtn.innerHTML =
        '<i class="bi bi-plus-circle"></i> Add Student';

    formMode.textContent = "Add New Student";

}


resetBtn.addEventListener("click", resetForm);


// ============================================
// 10. EDIT STUDENT
// ============================================

function editStudent(id) {

    const student = students.find(function(item) {

        return item.id === id;

    });


    if (!student) return;


    studentName.value = student.name;

    rollNumber.value = student.roll;

    studentClass.value = student.studentClass;

    editStudentId.value = student.id;


    submitBtn.innerHTML =
        '<i class="bi bi-pencil-square"></i> Update Student';

    formMode.textContent = "Edit Student";


    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


// ============================================
// 11. DELETE STUDENT
// ============================================

function deleteStudent(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this student?"
    );


    if (!confirmation) return;


    students = students.filter(function(student) {

        return student.id !== id;

    });


    if (editStudentId.value === id) {

        resetForm();

    }


    saveStudents();

    renderStudents();

    historySection.classList.add("d-none");


}


// ============================================
// 12. GET ATTENDANCE STATUS
// ============================================

function getStatus(student, date = attendanceDate.value) {

    return student.attendance[date] || "Not Marked";

}


// ============================================
// 13. CALCULATE ATTENDANCE PERCENTAGE
// ============================================

function calculateStudentPercentage(student) {

    const records = Object.values(student.attendance || {});


    const markedRecords = records.filter(function(status) {

        return status === "Present" || status === "Absent";

    });


    if (markedRecords.length === 0) {

        return 0;

    }


    const presentDays = markedRecords.filter(function(status) {

        return status === "Present";

    }).length;


    return Math.round(
        (presentDays / markedRecords.length) * 100
    );

}


// ============================================
// 14. RENDER STUDENT TABLE
// ============================================

function renderStudents() {

    studentTableBody.innerHTML = "";


    const searchValue = searchInput.value.toLowerCase().trim();

    const filterValue = filterAttendance.value;


    const filteredStudents = students.filter(function(student) {

        const matchesSearch =

            student.name.toLowerCase().includes(searchValue) ||

            student.roll.toLowerCase().includes(searchValue) ||

            student.studentClass.toLowerCase().includes(searchValue);


        const status = getStatus(student);

        const matchesFilter =

            filterValue === "all" ||

            status === filterValue;


        return matchesSearch && matchesFilter;

    });


    // Empty message

    emptyMessage.classList.toggle(
        "d-none",
        filteredStudents.length > 0
    );


    // Generate table records

    filteredStudents.forEach(function(student, index) {

        const status = getStatus(student);

        const percentage = calculateStudentPercentage(student);


        let badgeClass = "status-not-marked";


        if (status === "Present") {

            badgeClass = "status-present";

        }

        else if (status === "Absent") {

            badgeClass = "status-absent";

        }


        const row = document.createElement("tr");


        row.innerHTML = `

            <td>${index + 1}</td>

            <td>
                <strong>${escapeHTML(student.name)}</strong>
            </td>

            <td>${escapeHTML(student.roll)}</td>

            <td>${escapeHTML(student.studentClass)}</td>

            <td>

                <select
                    class="form-select attendance-select"
                    data-action="attendance"
                    data-id="${escapeHTML(student.id)}"
                    aria-label="Attendance status">

                    <option value="Not Marked"
                        ${status === "Not Marked" ? "selected" : ""}>
                        Not Marked
                    </option>

                    <option value="Present"
                        ${status === "Present" ? "selected" : ""}>
                        Present
                    </option>

                    <option value="Absent"
                        ${status === "Absent" ? "selected" : ""}>
                        Absent
                    </option>

                </select>

            </td>

            <td>
                <strong>${percentage}%</strong>
            </td>

            <td>

                <button
                    class="action-btn history-btn"
                    data-action="history"
                    data-id="${escapeHTML(student.id)}"
                    title="View History">

                    <i class="bi bi-clock-history"></i>

                </button>

            </td>

            <td>

                <button
                    class="action-btn edit-btn"
                    data-action="edit"
                    data-id="${escapeHTML(student.id)}"
                    title="Edit Student">

                    <i class="bi bi-pencil-square"></i>

                </button>

                <button
                    class="action-btn delete-btn"
                    data-action="delete"
                    data-id="${escapeHTML(student.id)}"
                    title="Delete Student">

                    <i class="bi bi-trash"></i>

                </button>

            </td>

        `;


        studentTableBody.appendChild(row);

    });


    updateDashboard();

}


// ============================================
// 15. UPDATE DASHBOARD STATISTICS
// ============================================

function updateDashboard() {

    const total = students.length;

    let present = 0;

    let absent = 0;


    students.forEach(function(student) {

        const status = getStatus(student);

        if (status === "Present") {

            present++;

        }

        else if (status === "Absent") {

            absent++;

        }

    });


    const marked = present + absent;


    const percentage = marked === 0

        ? 0

        : Math.round((present / marked) * 100);


    totalStudents.textContent = total;

    presentCount.textContent = present;

    absentCount.textContent = absent;

    attendancePercentage.textContent = percentage + "%";

}


// ============================================
// 16. MARK ATTENDANCE
// ============================================

function markAttendance(id, status) {

    const student = students.find(function(item) {

        return item.id === id;

    });


    if (!student) return;


    const date = attendanceDate.value;


    if (!date) {

        alert("Please select an attendance date!");

        return;

    }


    if (date > getTodayDate()) {

        alert("Future date attendance cannot be marked!");

        renderStudents();

        return;

    }


    if (status === "Not Marked") {

        delete student.attendance[date];

    }

    else {

        student.attendance[date] = status;

    }


    saveStudents();

    renderStudents();

}


// ============================================
// 17. MARK ALL STUDENTS PRESENT
// ============================================

markAllPresentBtn.addEventListener("click", function() {

    const date = attendanceDate.value;


    if (!students.length) {

        alert("No students available!");

        return;

    }


    if (!date || date > getTodayDate()) {

        alert("Please select today or a past date!");

        return;

    }


    const confirmation = confirm(
        "Mark all students as Present for " + formatDate(date) + "?"
    );


    if (!confirmation) return;


    students.forEach(function(student) {

        student.attendance[date] = "Present";

    });


    saveStudents();

    renderStudents();

    alert("All students marked Present!");

});


// ============================================
// 18. TABLE EVENT DELEGATION
// ============================================

studentTableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;


    const id = button.dataset.id;

    const action = button.dataset.action;


    if (action === "edit") {

        editStudent(id);

    }

    else if (action === "delete") {

        deleteStudent(id);

    }

    else if (action === "history") {

        showAttendanceHistory(id);

    }

});


studentTableBody.addEventListener("change", function(event) {

    const select = event.target.closest(
        'select[data-action="attendance"]'
    );


    if (!select) return;


    markAttendance(
        select.dataset.id,
        select.value
    );

});


// ============================================
// 19. SEARCH STUDENTS
// ============================================

searchInput.addEventListener("input", function() {

    renderStudents();

});


// ============================================
// 20. FILTER STUDENTS
// ============================================

filterAttendance.addEventListener("change", function() {

    renderStudents();

});


// ============================================
// 21. DATE CHANGE
// ============================================

attendanceDate.addEventListener("change", function() {

    renderStudents();

});


// ============================================
// 22. STUDENT ATTENDANCE HISTORY
// ============================================

function showAttendanceHistory(id) {

    const student = students.find(function(item) {

        return item.id === id;

    });


    if (!student) return;


    historyStudentName.textContent =
        student.name + " (" + student.roll + ")";


    historyTableBody.innerHTML = "";


    const records = Object.entries(student.attendance)
        .sort(function(a, b) {

            return b[0].localeCompare(a[0]);

        });


    if (records.length === 0) {

        historyTableBody.innerHTML = `
            <tr>
                <td colspan="2" class="text-center">
                    No attendance history available.
                </td>
            </tr>
        `;

    }


    records.forEach(function(record) {

        const date = record[0];

        const status = record[1];


        const row = document.createElement("tr");


        row.innerHTML = `

            <td>${formatDate(date)}</td>

            <td>
                <span class="status-badge ${
                    status === "Present"
                        ? "status-present"
                        : "status-absent"
                }">
                    ${escapeHTML(status)}
                </span>
            </td>

        `;


        historyTableBody.appendChild(row);

    });


    historySection.classList.remove("d-none");


    historySection.scrollIntoView({

        behavior: "smooth"

    });

}


// Close history

closeHistoryBtn.addEventListener("click", function() {

    historySection.classList.add("d-none");

});


// ============================================
// 23. CSV REPORT DOWNLOAD
// ============================================

function downloadCSV() {

    if (!attendanceDate.value) {

        alert("Please select a date!");

        return;

    }


    if (!students.length) {

        alert("No student records available!");

        return;

    }


    const date = attendanceDate.value;


    const headers = [

        "Sr No",

        "Student Name",

        "Roll Number",

        "Class",

        "Attendance Date",

        "Attendance Status",

        "Overall Attendance Percentage"

    ];


    const rows = students.map(function(student, index) {

        return [

            index + 1,

            student.name,

            student.roll,

            student.studentClass,

            date,

            getStatus(student, date),

            calculateStudentPercentage(student) + "%"

        ];

    });


    // Escape CSV values

    function escapeCSV(value) {

        let text = String(value ?? "");


        // Prevent spreadsheet formula injection

        if (/^[\s]*[=+\-@]/.test(text)) {

            text = "'" + text;

        }


        return '"' + text.replace(/"/g, '""') + '"';

    }


    const csvContent = [

        headers,

        ...rows

    ].map(function(row) {

        return row.map(escapeCSV).join(",");

    }).join("\r\n");


    // Create CSV file

    const blob = new Blob(

        ["\uFEFF" + csvContent],

        { type: "text/csv;charset=utf-8;" }

    );


    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");


    link.href = url;

    link.download = `Attendance_Report_${date}.csv`;


    document.body.appendChild(link);

    link.click();

    link.remove();


    setTimeout(function() {

        URL.revokeObjectURL(url);

    }, 1000);

}


downloadCSVBtn.addEventListener("click", downloadCSV);


// ============================================
// 24. PDF REPORT DOWNLOAD
// ============================================

function downloadPDF() {

    if (!attendanceDate.value) {

        alert("Please select a date!");

        return;

    }


    if (!students.length) {

        alert("No student records available!");

        return;

    }


    if (!window.jspdf) {

        alert("PDF library not loaded. Check your internet connection.");

        return;

    }


    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();


    const date = attendanceDate.value;


    // Calculate selected date statistics

    let present = 0;

    let absent = 0;

    let notMarked = 0;


    students.forEach(function(student) {

        const status = getStatus(student, date);


        if (status === "Present") {

            present++;

        }

        else if (status === "Absent") {

            absent++;

        }

        else {

            notMarked++;

        }

    });


    const total = students.length;

    const marked = present + absent;


    const percentage = marked === 0

        ? 0

        : Math.round((present / marked) * 100);


    // PDF TITLE

    doc.setFont("helvetica", "bold");

    doc.setFontSize(18);

    doc.setTextColor(37, 99, 235);


    doc.text(
        "STUDENT ATTENDANCE REPORT",
        105,
        20,
        { align: "center" }
    );


    // Report details

    doc.setFont("helvetica", "normal");

    doc.setFontSize(10);

    doc.setTextColor(70, 70, 70);


    doc.text(`Attendance Date: ${formatDate(date)}`, 14, 35);

    doc.text(
        `Generated On: ${new Date().toLocaleDateString("en-IN")}`,
        14,
        42
    );


    // SUMMARY

    doc.setFont("helvetica", "bold");

    doc.setFontSize(13);

    doc.setTextColor(0, 0, 0);

    doc.text("Attendance Summary", 14, 55);


    doc.setFont("helvetica", "normal");

    doc.setFontSize(10);


    doc.text(`Total Students: ${total}`, 14, 65);

    doc.text(`Present: ${present}`, 14, 72);

    doc.text(`Absent: ${absent}`, 14, 79);

    doc.text(`Not Marked: ${notMarked}`, 14, 86);

    doc.text(`Attendance Percentage: ${percentage}%`, 14, 93);


    // TABLE DATA

    const tableData = students.map(function(student, index) {

        return [

            index + 1,

            student.name,

            student.roll,

            student.studentClass,

            getStatus(student, date),

            calculateStudentPercentage(student) + "%"

        ];

    });


    // Generate PDF table

    doc.autoTable({

        startY: 103,

        head: [[

            "Sr No",

            "Student Name",

            "Roll Number",

            "Class",

            "Status",

            "Attendance %"

        ]],

        body: tableData,

        theme: "grid",

        headStyles: {

            fillColor: [37, 99, 235],

            textColor: [255, 255, 255],

            fontSize: 9

        },

        bodyStyles: {

            fontSize: 8,

            textColor: [50, 50, 50]

        },

        alternateRowStyles: {

            fillColor: [240, 245, 255]

        },

        styles: {

            cellPadding: 4,

            overflow: "linebreak"

        },

        margin: {

            left: 14,

            right: 14,

            bottom: 18

        }

    });


    // Footer on every page

    const pageCount = doc.internal.getNumberOfPages();


    for (let i = 1; i <= pageCount; i++) {

        doc.setPage(i);

        doc.setFontSize(8);

        doc.setTextColor(120, 120, 120);


        doc.text(

            `Page ${i} of ${pageCount} | Student Attendance Management System`,

            105,

            290,

            { align: "center" }

        );

    }


    // Download PDF

    doc.save(`Attendance_Report_${date}.pdf`);

}


downloadPDFBtn.addEventListener("click", downloadPDF);


// ============================================
// 25. INITIALIZE APPLICATION
// ============================================

function initializeApp() {

    loadStudents();

    renderStudents();

    resetForm();

}


// Start application

initializeApp();

