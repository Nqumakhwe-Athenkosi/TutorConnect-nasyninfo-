import {
    db,
    auth,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    doc,
    deleteDoc
} from './firebase-config.js';


import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";



/* ============================================================
   ADMIN CONFIGURATION
============================================================ */

const ADMIN_UID =
    "cTprREW0G8Svd7VzRS2REPQC2Ge2";



/* ============================================================
   EMAILJS CONFIGURATION
============================================================ */

const SERVICE_ID =
    "service_3dup2ow";

const TEMPLATE_UNIFIED =
    "template_koqdj3s";

const PUBLIC_KEY =
    "DFnRe49nAHdnsZKQA";



/* ============================================================
   GLOBAL VARIABLES
============================================================ */

let allBookings = [];

let trashedBookings = [];

let currentFilter = "all";

let currentView = "bookings";

let statusChart = null;

let weeklyChart = null;



/* ============================================================
   ELEMENTS
============================================================ */

const loginScreen =
    document.getElementById("loginScreen");

const dashboardApp =
    document.getElementById("dashboardApp");

const loginForm =
    document.getElementById("loginForm");

const loginButton =
    document.getElementById("loginButton");

const loginError =
    document.getElementById("loginError");



/* ============================================================
   LOGIN ERROR
============================================================ */

function showLoginError(message) {

    loginError.textContent = message;

    loginError.style.display = "block";
}


function hideLoginError() {

    loginError.textContent = "";

    loginError.style.display = "none";
}



/* ============================================================
   AUTH STATE
============================================================ */

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        loginScreen.style.display = "flex";

        dashboardApp.style.display = "none";

        return;
    }


    if (user.uid !== ADMIN_UID) {

        await signOut(auth);

        loginScreen.style.display = "flex";

        dashboardApp.style.display = "none";

        showLoginError(
            "This account is not authorized to access the admin dashboard."
        );

        return;
    }


    // Authorized administrator

    loginScreen.style.display = "none";

    dashboardApp.style.display = "block";


    initializeDashboard();

});



/* ============================================================
   LOGIN
============================================================ */

loginForm.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();

        hideLoginError();


        const email =
            document
                .getElementById("loginEmail")
                .value
                .trim();


        const password =
            document
                .getElementById("loginPassword")
                .value;


        loginButton.disabled = true;

        loginButton.textContent =
            "Signing in...";


        try {

            const credentials =
                await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );


            const user =
                credentials.user;


            if (user.uid !== ADMIN_UID) {

                await signOut(auth);

                throw new Error(
                    "This account is not authorized to access the admin dashboard."
                );
            }


        } catch (error) {

            console.error(
                "Login error:",
                error
            );


            let message =
                "Unable to sign in. Please check your email and password.";


            if (
                error.code ===
                    "auth/invalid-credential" ||
                error.code ===
                    "auth/wrong-password" ||
                error.code ===
                    "auth/user-not-found"
            ) {

                message =
                    "Incorrect email or password.";
            }


            if (
                error.code ===
                "auth/too-many-requests"
            ) {

                message =
                    "Too many unsuccessful attempts. Please try again later.";
            }


            if (
                error.message &&
                error.message.includes(
                    "not authorized"
                )
            ) {

                message =
                    error.message;
            }


            showLoginError(message);


        } finally {

            loginButton.disabled = false;

            loginButton.textContent =
                "Sign In";
        }

    }
);



/* ============================================================
   TOAST
============================================================ */

function showToast(
    message,
    isError = false
) {

    const toast =
        document.getElementById("toastMsg");


    toast.textContent =
        message;


    toast.style.backgroundColor =
        isError
            ? "#dc2626"
            : "#10b981";


    toast.style.opacity = "1";


    setTimeout(() => {

        toast.style.opacity = "0";

    }, 5000);
}



/* ============================================================
   BACKGROUND
============================================================ */

const DEFAULT_BG_URL =
    "https://www.psypost.org/wp-content/uploads/2024/08/neural-homophily.jpg";


function setBackgroundImage(url) {

    if (
        !url ||
        !url.trim()
    ) {
        return;
    }


    document.body.style.backgroundImage =
        `url("${url}")`;


    document.body.style.backgroundSize =
        "cover";


    document.body.style.backgroundAttachment =
        "fixed";


    document.body.style.backgroundPosition =
        "center";


    localStorage.setItem(
        "adminBgImage",
        url
    );


    showToast(
        "✅ Background image applied."
    );
}



function resetBackgroundImage() {

    document.body.style.backgroundImage =
        "";


    document.body.style.background =
        "#f0f2f8";


    localStorage.removeItem(
        "adminBgImage"
    );


    showToast(
        "Background reset to default."
    );
}



function loadSavedBackground() {

    const saved =
        localStorage.getItem(
            "adminBgImage"
        );


    if (saved) {

        setBackgroundImage(saved);

    } else {

        setBackgroundImage(
            DEFAULT_BG_URL
        );
    }
}



/* ============================================================
   EMAILJS
============================================================ */

async function sendUnifiedEmail(
    templateParams
) {

    const url =
        "https://api.emailjs.com/api/v1.0/email/send";


    const payload = {

        service_id:
            SERVICE_ID,

        template_id:
            TEMPLATE_UNIFIED,

        user_id:
            PUBLIC_KEY,

        template_params:
            templateParams
    };


    console.log(
        "📧 EmailJS parameters:",
        templateParams
    );


    try {

        const response =
            await fetch(
                url,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(payload)
                }
            );


        const text =
            await response.text();


        console.log(
            "📧 EmailJS response:",
            response.status,
            text
        );


        if (!response.ok) {

            throw new Error(
                `EmailJS error ${response.status}: ${text}`
            );
        }


        if (text !== "OK") {

            throw new Error(
                `Unexpected EmailJS response: ${text}`
            );
        }


        return {
            success: true
        };


    } catch (error) {

        console.error(
            "❌ EmailJS failed:",
            error
        );


        return {

            success: false,

            error:
                error.message
        };
    }
}



/* ============================================================
   TEST EMAIL
============================================================ */

async function testEmailConnection() {

    showToast(
        "📧 Sending test email..."
    );


    const testParams = {

        decision:
            "✅ TEST",

        approved:
            true,

        fullName:
            "Test User",

        surname:
            "Test",

        bookingId:
            "TEST123",

        preferredDate:
            "2026-07-11",

        preferredTime:
            "12:30",

        subject:
            "Maths/Physics",

        hoursPerWeek:
            "2",

        totalWeekly:
            "100",

        to_email:
            "nqumakhweathenkosi@gmail.com"
    };


    const result =
        await sendUnifiedEmail(
            testParams
        );


    if (result.success) {

        showToast(
            "✅ Test email sent successfully."
        );

    } else {

        showToast(
            `❌ Test email failed: ${result.error}`,
            true
        );
    }
}



/* ============================================================
   FETCH BOOKINGS
============================================================ */

async function fetchBookings() {

    try {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "registrations"
                )
            );


        const bookings = [];


        snapshot.forEach(
            (document) => {

                bookings.push({

                    id:
                        document.id,

                    ...document.data()
                });

            }
        );


        bookings.sort(
            (a, b) => {

                const aDate =
                    a.createdAt &&
                    typeof a.createdAt.toDate ===
                        "function"
                        ? a.createdAt.toDate()
                        : new Date(
                            a.createdAt || 0
                        );


                const bDate =
                    b.createdAt &&
                    typeof b.createdAt.toDate ===
                        "function"
                        ? b.createdAt.toDate()
                        : new Date(
                            b.createdAt || 0
                        );


                return (
                    bDate - aDate
                );
            }
        );


        allBookings =
            bookings;


        if (
            currentView ===
            "bookings"
        ) {

            updateStatsAndCharts();

            renderBookingsTable();
        }


    } catch (error) {

        console.error(
            "❌ Fetch bookings failed:",
            error
        );


        document.getElementById(
            "tableBody"
        ).innerHTML = `

            <tr>

                <td
                    colspan="8"
                    style="color:red;text-align:center;padding:30px;"
                >

                    Error loading bookings:
                    ${error.message}

                </td>

            </tr>
        `;
    }
}



/* ============================================================
   FETCH TRASH
============================================================ */

async function fetchTrash() {

    try {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "deletedBookings"
                )
            );


        const deleted = [];


        snapshot.forEach(
            (document) => {

                deleted.push({

                    id:
                        document.id,

                    ...document.data()
                });

            }
        );


        deleted.sort(
            (a, b) =>
                String(
                    b.deletedAt || ""
                ).localeCompare(
                    String(
                        a.deletedAt || ""
                    )
                )
        );


        trashedBookings =
            deleted;


        if (
            currentView ===
            "trash"
        ) {

            renderTrashTable();
        }


    } catch (error) {

        console.error(
            "❌ Fetch trash failed:",
            error
        );


        document.getElementById(
            "trashBody"
        ).innerHTML = `

            <tr>

                <td
                    colspan="7"
                    style="color:red;text-align:center;padding:30px;"
                >

                    Failed to load trash:
                    ${error.message}

                </td>

            </tr>
        `;
    }
}



/* ============================================================
   MOVE TO TRASH
============================================================ */

async function moveToTrash(
    booking,
    button
) {

    const bookingNumber =
        booking.bookingId ||
        booking.id;


    if (
        !confirm(
            `Move booking #${bookingNumber} to trash?\n\nYou can restore it later.`
        )
    ) {

        return;
    }


    const originalText =
        button
            ? button.textContent
            : "";


    if (button) {

        button.disabled = true;

        button.textContent =
            "Moving...";
    }


    try {

        const trashData = {
            ...booking
        };


        delete trashData.id;


        trashData.deletedAt =
            new Date().toISOString();


        trashData.originalId =
            booking.id;


        await addDoc(
            collection(
                db,
                "deletedBookings"
            ),
            trashData
        );


        await deleteDoc(
            doc(
                db,
                "registrations",
                booking.id
            )
        );


        showToast(
            `🗑️ ${booking.title || ""} ${booking.surname || ""} moved to trash.`
        );


        await fetchBookings();

        await fetchTrash();


    } catch (error) {

        console.error(
            "Trash error:",
            error
        );


        showToast(
            `❌ Move to trash failed: ${error.message}`,
            true
        );


    } finally {

        if (button) {

            button.disabled = false;

            button.textContent =
                originalText;
        }
    }
}



/* ============================================================
   RESTORE
============================================================ */

async function restoreFromTrash(
    trashDoc
) {

    const bookingNumber =
        trashDoc.bookingId ||
        trashDoc.id;


    if (
        !confirm(
            `Restore booking #${bookingNumber}?`
        )
    ) {

        return;
    }


    try {

        const restoreData = {
            ...trashDoc
        };


        delete restoreData.id;

        delete restoreData.deletedAt;

        delete restoreData.originalId;


        await addDoc(
            collection(
                db,
                "registrations"
            ),
            restoreData
        );


        await deleteDoc(
            doc(
                db,
                "deletedBookings",
                trashDoc.id
            )
        );


        showToast(
            `♻️ ${trashDoc.title || ""} ${trashDoc.surname || ""} restored.`
        );


        await fetchTrash();

        await fetchBookings();


    } catch (error) {

        console.error(
            "Restore error:",
            error
        );


        showToast(
            `❌ Restore failed: ${error.message}`,
            true
        );
    }
}



/* ============================================================
   PERMANENT DELETE
============================================================ */

async function permanentDelete(
    trashDoc,
    button
) {

    const bookingNumber =
        trashDoc.bookingId ||
        trashDoc.id;


    if (
        !confirm(
            `⚠️ PERMANENTLY DELETE booking #${bookingNumber}?\n\nThis cannot be undone.`
        )
    ) {

        return;
    }


    if (button) {

        button.disabled = true;

        button.textContent =
            "Deleting...";
    }


    try {

        await deleteDoc(
            doc(
                db,
                "deletedBookings",
                trashDoc.id
            )
        );


        showToast(
            "🗑️ Booking permanently deleted."
        );


        await fetchTrash();


    } catch (error) {

        console.error(
            "Permanent delete error:",
            error
        );


        showToast(
            `❌ Delete failed: ${error.message}`,
            true
        );


    } finally {

        if (button) {

            button.disabled = false;

            button.textContent =
                "Permanent Delete";
        }
    }
}



/* ============================================================
   EMPTY TRASH
============================================================ */

async function emptyTrash() {

    if (
        !confirm(
            "⚠️ EMPTY TRASH?\n\nAll trashed bookings will be permanently deleted."
        )
    ) {

        return;
    }


    if (
        !confirm(
            "⚠️ FINAL WARNING\n\nThis action cannot be undone. Continue?"
        )
    ) {

        return;
    }


    try {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "deletedBookings"
                )
            );


        const deletions =
            snapshot.docs.map(
                document =>
                    deleteDoc(
                        doc(
                            db,
                            "deletedBookings",
                            document.id
                        )
                    )
            );


        await Promise.all(
            deletions
        );


        showToast(
            "🗑️ Trash permanently emptied."
        );


        await fetchTrash();


    } catch (error) {

        console.error(
            "Empty trash error:",
            error
        );


        showToast(
            `❌ Empty trash failed: ${error.message}`,
            true
        );
    }
}



/* ============================================================
   STATS + CHARTS
============================================================ */

function updateStatsAndCharts() {

    const total =
        allBookings.length;


    const pending =
        allBookings.filter(
            booking =>
                booking.status ===
                "pending_approval"
        ).length;


    const approved =
        allBookings.filter(
            booking =>
                booking.status ===
                "approved"
        ).length;


    const rejected =
        allBookings.filter(
            booking =>
                booking.status ===
                "rejected"
        ).length;


    const revenue =
        allBookings
            .filter(
                booking =>
                    booking.status ===
                    "approved"
            )
            .reduce(
                (sum, booking) =>
                    sum +
                    Number(
                        booking.totalWeekly || 0
                    ),
                0
            );


    document.getElementById(
        "totalBookings"
    ).textContent =
        total;


    document.getElementById(
        "pendingCount"
    ).textContent =
        pending;


    document.getElementById(
        "approvedCount"
    ).textContent =
        approved;


    document.getElementById(
        "totalRevenue"
    ).textContent =
        `R${revenue.toFixed(2)}`;



    /* STATUS CHART */

    if (statusChart) {

        statusChart.destroy();
    }


    const pieCanvas =
        document.getElementById(
            "statusPieChart"
        );


    statusChart =
        new Chart(
            pieCanvas,
            {
                type: "doughnut",

                data: {

                    labels: [
                        "Pending",
                        "Approved",
                        "Rejected"
                    ],

                    datasets: [
                        {
                            data: [
                                pending,
                                approved,
                                rejected
                            ],

                            backgroundColor: [
                                "#f59e0b",
                                "#10b981",
                                "#ef4444"
                            ]
                        }
                    ]
                }
            }
        );



    /* RECENT BOOKINGS */

    const dateMap =
        new Map();


    const today =
        new Date();


    for (
        let i = 0;
        i < 14;
        i++
    ) {

        const date =
            new Date();


        date.setDate(
            today.getDate() - i
        );


        const key =
            date
                .toISOString()
                .slice(0, 10);


        dateMap.set(
            key,
            0
        );
    }


    allBookings.forEach(
        booking => {

            let date = "";


            if (
                booking.createdAt &&
                typeof booking.createdAt.toDate ===
                    "function"
            ) {

                date =
                    booking.createdAt
                        .toDate()
                        .toISOString()
                        .slice(0, 10);

            } else if (
                typeof booking.createdAt ===
                "string"
            ) {

                date =
                    booking.createdAt
                        .slice(0, 10);

            } else {

                date =
                    (
                        booking.preferredDate ||
                        ""
                    ).slice(0, 10);
            }


            if (
                dateMap.has(date)
            ) {

                dateMap.set(
                    date,
                    dateMap.get(date) + 1
                );
            }

        }
    );


    const labels =
        Array.from(
            dateMap.keys()
        ).sort();


    const values =
        labels.map(
            key =>
                dateMap.get(key)
        );


    if (weeklyChart) {

        weeklyChart.destroy();
    }


    const barCanvas =
        document.getElementById(
            "weeklyBarChart"
        );


    weeklyChart =
        new Chart(
            barCanvas,
            {
                type: "bar",

                data: {

                    labels,

                    datasets: [
                        {
                            label:
                                "Bookings",

                            data:
                                values,

                            backgroundColor:
                                "#818cf8"
                        }
                    ]
                }
            }
        );
}



/* ============================================================
   RENDER BOOKINGS
============================================================ */

function renderBookingsTable() {

    const tbody =
        document.getElementById(
            "tableBody"
        );


    const searchTerm =
        document.getElementById(
            "searchInput"
        )
        .value
        .toLowerCase();


    let filtered =
        allBookings.filter(
            booking =>
                currentFilter === "all"
                    ? true
                    : booking.status ===
                        currentFilter
        );


    if (searchTerm) {

        filtered =
            filtered.filter(
                booking =>

                    (
                        booking.surname ||
                        ""
                    )
                    .toLowerCase()
                    .includes(
                        searchTerm
                    )

                    ||

                    (
                        booking.email ||
                        ""
                    )
                    .toLowerCase()
                    .includes(
                        searchTerm
                    )

                    ||

                    (
                        booking.bookingId ||
                        ""
                    )
                    .toLowerCase()
                    .includes(
                        searchTerm
                    )
            );
    }


    if (
        filtered.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="empty-row"
                >

                    📭 No bookings found

                </td>

            </tr>
        `;

        return;
    }


    tbody.innerHTML =
        filtered
            .map(
                booking => `

                <tr>

                    <td>
                        <strong>
                            ${
                                booking.bookingId ||
                                "—"
                            }
                        </strong>
                    </td>


                    <td>
                        ${
                            booking.title ||
                            ""
                        }

                        ${
                            booking.surname ||
                            ""
                        }
                    </td>


                    <td>
                        ${
                            booking.email ||
                            ""
                        }
                    </td>


                    <td>

                        ${
                            booking.educationLevel ===
                            "high school"

                                ? "🏫 High School"

                                : "🎓 University"
                        }

                    </td>


                    <td>

                        ${
                            booking.preferredDate ||
                            ""
                        }

                        ${
                            booking.preferredTime
                                ? " " +
                                  booking.preferredTime.slice(
                                      0,
                                      5
                                  )
                                : ""
                        }

                    </td>


                    <td>
                        R${
                            booking.totalWeekly ||
                            0
                        }
                    </td>


                    <td>

                        <span
                            class="status-badge ${
                                booking.status ===
                                "pending_approval"

                                    ? "status-pending"

                                    : booking.status ===
                                      "approved"

                                        ? "status-approved"

                                        : "status-rejected"
                            }"
                        >

                            ${
                                booking.status ===
                                "pending_approval"

                                    ? "Pending"

                                    : booking.status ===
                                      "approved"

                                        ? "Approved"

                                        : "Rejected"
                            }

                        </span>

                    </td>


                    <td class="action-buttons">

                        ${
                            booking.status ===
                            "pending_approval"

                                ? `

                                    <button
                                        class="btn-sm btn-approve"
                                        data-id="${booking.id}"
                                    >
                                        Approve
                                    </button>


                                    <button
                                        class="btn-sm btn-reject"
                                        data-id="${booking.id}"
                                    >
                                        Reject
                                    </button>

                                `

                                : ""
                        }


                        <button
                            class="btn-sm btn-delete delete-to-trash"
                            data-id="${booking.id}"
                        >

                            <i class="fas fa-trash-alt"></i>

                            Delete

                        </button>

                    </td>

                </tr>
            `
            )
            .join("");



    /* ========================================================
       APPROVE
    ======================================================== */

    document
        .querySelectorAll(
            ".btn-approve"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    async () => {

                        const id =
                            button.dataset.id;


                        const booking =
                            allBookings.find(
                                item =>
                                    item.id ===
                                    id
                            );


                        if (!booking) {

                            showToast(
                                "❌ Booking not found.",
                                true
                            );

                            return;
                        }


                        const name =
                            `${booking.title || ""} ${booking.surname || ""}`
                                .trim();


                        const studentEmail =
                            (
                                booking.email ||
                                ""
                            ).trim();


                        if (!studentEmail) {

                            showToast(
                                "❌ This booking has no email address.",
                                true
                            );

                            return;
                        }


                        if (
                            !confirm(
                                `Approve ${name}?\n\nA confirmation email will be sent to:\n${studentEmail}`
                            )
                        ) {

                            return;
                        }


                        button.disabled =
                            true;

                        button.textContent =
                            "Approving...";


                        try {

                            /* --------------------------------
                               UPDATE FIRESTORE
                            -------------------------------- */

                            await updateDoc(
                                doc(
                                    db,
                                    "registrations",
                                    booking.id
                                ),
                                {
                                    status:
                                        "approved"
                                }
                            );


                            /* --------------------------------
                               PREPARE EMAIL
                            -------------------------------- */

                            const emailParams = {

                                decision:
                                    "✅ APPROVED",

                                approved:
                                    true,

                                fullName:
                                    name,

                                surname:
                                    booking.surname ||
                                    "",

                                bookingId:
                                    booking.bookingId ||
                                    booking.id,

                                preferredDate:
                                    booking.preferredDate ||
                                    "",

                                preferredTime:
                                    booking.preferredTime ||
                                    "",

                                subject:
                                    booking.subject ||
                                    booking.physicsTopic ||
                                    "Maths/Physics",

                                hoursPerWeek:
                                    booking.hoursPerWeek ||
                                    "",

                                totalWeekly:
                                    booking.totalWeekly ||
                                    0,

                                to_email:
                                    studentEmail
                            };


                            console.log(
                                "📧 APPROVAL EMAIL:",
                                emailParams
                            );


                            /* --------------------------------
                               SEND EMAIL
                            -------------------------------- */

                            const result =
                                await sendUnifiedEmail(
                                    emailParams
                                );


                            if (
                                result.success
                            ) {

                                showToast(
                                    `✅ ${name} approved. Confirmation email sent to ${studentEmail}.`
                                );

                            } else {

                                showToast(
                                    `⚠️ ${name} was approved, but the confirmation email failed.`,
                                    true
                                );

                                console.error(
                                    "EmailJS error:",
                                    result.error
                                );
                            }


                        } catch (error) {

                            console.error(
                                "Approval error:",
                                error
                            );


                            showToast(
                                `❌ Approval failed: ${error.message}`,
                                true
                            );


                        } finally {

                            button.disabled =
                                false;

                            button.textContent =
                                "Approve";


                            await fetchBookings();
                        }

                    }
                );

            }
        );



    /* ========================================================
       REJECT
    ======================================================== */

    document
        .querySelectorAll(
            ".btn-reject"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    async () => {

                        const id =
                            button.dataset.id;


                        const booking =
                            allBookings.find(
                                item =>
                                    item.id ===
                                    id
                            );


                        if (!booking) {

                            showToast(
                                "❌ Booking not found.",
                                true
                            );

                            return;
                        }


                        const name =
                            `${booking.title || ""} ${booking.surname || ""}`
                                .trim();


                        if (
                            !confirm(
                                `Reject ${name}?\n\nNo email will be sent.`
                            )
                        ) {

                            return;
                        }


                        button.disabled =
                            true;

                        button.textContent =
                            "Rejecting...";


                        try {

                            await updateDoc(
                                doc(
                                    db,
                                    "registrations",
                                    booking.id
                                ),
                                {
                                    status:
                                        "rejected"
                                }
                            );


                            // IMPORTANT:
                            // NO EMAIL IS SENT HERE.

                            showToast(
                                `❌ ${name} rejected. No email sent.`
                            );


                        } catch (error) {

                            console.error(
                                "Rejection error:",
                                error
                            );


                            showToast(
                                `❌ Rejection failed: ${error.message}`,
                                true
                            );


                        } finally {

                            button.disabled =
                                false;

                            button.textContent =
                                "Reject";


                            await fetchBookings();
                        }

                    }
                );

            }
        );



    /* ========================================================
       DELETE
    ======================================================== */

    document
        .querySelectorAll(
            ".delete-to-trash"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    async () => {

                        const id =
                            button.dataset.id;


                        const booking =
                            allBookings.find(
                                item =>
                                    item.id ===
                                    id
                            );


                        if (!booking) {

                            showToast(
                                "❌ Booking not found.",
                                true
                            );

                            return;
                        }


                        await moveToTrash(
                            booking,
                            button
                        );

                    }
                );

            }
        );
}



/* ============================================================
   RENDER TRASH
============================================================ */

function renderTrashTable() {

    const tbody =
        document.getElementById(
            "trashBody"
        );


    if (
        trashedBookings.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    class="empty-row"
                >

                    🗑️ Trash is empty

                </td>

            </tr>
        `;

        return;
    }


    tbody.innerHTML =
        trashedBookings
            .map(
                item => `

                <tr>

                    <td>

                        <strong>
                            ${
                                item.bookingId ||
                                "—"
                            }
                        </strong>

                    </td>


                    <td>

                        ${
                            item.title ||
                            ""
                        }

                        ${
                            item.surname ||
                            ""
                        }

                    </td>


                    <td>
                        ${
                            item.email ||
                            ""
                        }
                    </td>


                    <td>

                        ${
                            item.deletedAt
                                ? new Date(
                                    item.deletedAt
                                  ).toLocaleString()
                                : "Unknown"
                        }

                    </td>


                    <td>
                        R${
                            item.totalWeekly ||
                            0
                        }
                    </td>


                    <td>

                        <span
                            class="status-badge ${
                                item.status ===
                                "pending_approval"

                                    ? "status-pending"

                                    : item.status ===
                                      "approved"

                                        ? "status-approved"

                                        : "status-rejected"
                            }"
                        >

                            ${
                                item.status ||
                                "Unknown"
                            }

                        </span>

                    </td>


                    <td class="action-buttons">

                        <button
                            class="btn-sm btn-restore restore-trash"
                            data-id="${item.id}"
                        >

                            <i class="fas fa-trash-restore"></i>

                            Restore

                        </button>


                        <button
                            class="btn-sm btn-permanent permanent-delete"
                            data-id="${item.id}"
                        >

                            <i class="fas fa-trash-can"></i>

                            Permanent Delete

                        </button>

                    </td>

                </tr>
            `
            )
            .join("");



    /* RESTORE */

    document
        .querySelectorAll(
            ".restore-trash"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    async () => {

                        const id =
                            button.dataset.id;


                        const item =
                            trashedBookings.find(
                                trash =>
                                    trash.id ===
                                    id
                            );


                        if (item) {

                            await restoreFromTrash(
                                item
                            );
                        }

                    }
                );

            }
        );



    /* PERMANENT DELETE */

    document
        .querySelectorAll(
            ".permanent-delete"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    async () => {

                        const id =
                            button.dataset.id;


                        const item =
                            trashedBookings.find(
                                trash =>
                                    trash.id ===
                                    id
                            );


                        if (item) {

                            await permanentDelete(
                                item,
                                button
                            );
                        }

                    }
                );

            }
        );
}



/* ============================================================
   VIEWS
============================================================ */

function showBookingsView() {

    currentView =
        "bookings";


    document.getElementById(
        "mainView"
    ).style.display =
        "block";


    document.getElementById(
        "trashView"
    ).style.display =
        "none";


    fetchBookings();
}



function showTrashView() {

    currentView =
        "trash";


    document.getElementById(
        "mainView"
    ).style.display =
        "none";


    document.getElementById(
        "trashView"
    ).style.display =
        "block";


    fetchTrash();
}



/* ============================================================
   DASHBOARD INITIALIZATION
============================================================ */

let dashboardInitialized =
    false;


function initializeDashboard() {

    if (
        dashboardInitialized
    ) {

        return;
    }


    dashboardInitialized =
        true;


    /* REFRESH */

    document
        .getElementById(
            "refreshDashboardBtn"
        )
        .addEventListener(
            "click",
            () => fetchBookings()
        );


    /* TRASH */

    document
        .getElementById(
            "showTrashBtn"
        )
        .addEventListener(
            "click",
            showTrashView
        );


    /* BACK */

    document
        .getElementById(
            "backToBookingsBtn"
        )
        .addEventListener(
            "click",
            showBookingsView
        );


    /* EMPTY TRASH */

    document
        .getElementById(
            "emptyTrashBtn"
        )
        .addEventListener(
            "click",
            emptyTrash
        );


    /* TEST EMAIL */

    document
        .getElementById(
            "testEmailBtn"
        )
        .addEventListener(
            "click",
            testEmailConnection
        );


    /* LOGOUT */

    document
        .getElementById(
            "logoutBtn"
        )
        .addEventListener(
            "click",
            async () => {

                if (
                    !confirm(
                        "Log out of the admin dashboard?"
                    )
                ) {

                    return;
                }


                await signOut(
                    auth
                );

            }
        );


    /* BACKGROUND */

    document
        .getElementById(
            "setBackgroundBtn"
        )
        .addEventListener(
            "click",
            () => {

                const current =
                    localStorage.getItem(
                        "adminBgImage"
                    ) ||
                    DEFAULT_BG_URL;


                const url =
                    prompt(
                        "Enter direct image URL:",
                        current
                    );


                if (
                    url &&
                    url.trim()
                ) {

                    setBackgroundImage(
                        url.trim()
                    );
                }

            }
        );


    document
        .getElementById(
            "resetBackgroundBtn"
        )
        .addEventListener(
            "click",
            resetBackgroundImage
        );


    /* FILTERS */

    document
        .querySelectorAll(
            ".filter-chip"
        )
        .forEach(
            chip => {

                chip.addEventListener(
                    "click",
                    () => {

                        document
                            .querySelectorAll(
                                ".filter-chip"
                            )
                            .forEach(
                                item =>
                                    item.classList.remove(
                                        "active"
                                    )
                            );


                        chip.classList.add(
                            "active"
                        );


                        currentFilter =
                            chip.dataset.filter;


                        renderBookingsTable();

                    }
                );

            }
        );


    /* SEARCH */

    document
        .getElementById(
            "searchInput"
        )
        .addEventListener(
            "input",
            () =>
                renderBookingsTable()
        );


    loadSavedBackground();


    fetchBookings();


    fetchTrash();


    /* AUTO REFRESH */

    setInterval(
        () => {

            if (
                currentView ===
                "bookings"
            ) {

                fetchBookings();

            } else {

                fetchTrash();
            }

        },
        45000
    );
}