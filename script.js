import {
    db,
    collection,
    addDoc,
    serverTimestamp,
    getDocs
} from './firebase-config.js';


// ============================================================
// DOM ELEMENTS
// ============================================================

const highSchoolBtn = document.getElementById('highSchoolBtn');
const universityBtn = document.getElementById('universityBtn');

const highSchoolForm = document.getElementById('highSchoolForm');
const universityForm = document.getElementById('universityForm');

const grade = document.getElementById('grade');
const hsSubject = document.getElementById('hsSubject');
const mathPaperGroup = document.getElementById('mathPaperGroup');

const form = document.getElementById('tutoringForm');

const sessionDate = document.getElementById('sessionDate');
const sessionTime = document.getElementById('sessionTime');

const slotStatus = document.getElementById('slotStatus');


// ============================================================
// VARIABLES
// ============================================================

let selectedHSHours = 2;
let selectedUniHours = 2;


// ============================================================
// HIGH SCHOOL / UNIVERSITY TOGGLE
// ============================================================

function setActiveToggle(activeBtn, inactiveBtn) {

    if (!activeBtn || !inactiveBtn) {
        return;
    }

    activeBtn.classList.add('active');
    inactiveBtn.classList.remove('active');
}


// ============================================================
// HIGH SCHOOL BUTTON
// ============================================================

if (highSchoolBtn) {

    highSchoolBtn.addEventListener('click', () => {

        setActiveToggle(
            highSchoolBtn,
            universityBtn
        );

        if (highSchoolForm) {
            highSchoolForm.classList.remove('hidden');
        }

        if (universityForm) {
            universityForm.classList.add('hidden');
        }

    });

}


// ============================================================
// UNIVERSITY BUTTON
// ============================================================

if (universityBtn) {

    universityBtn.addEventListener('click', () => {

        setActiveToggle(
            universityBtn,
            highSchoolBtn
        );

        if (universityForm) {
            universityForm.classList.remove('hidden');
        }

        if (highSchoolForm) {
            highSchoolForm.classList.add('hidden');
        }

    });

}


// ============================================================
// HOURS SELECTION
// ============================================================

function setupHourButtons(
    containerId,
    hiddenInputId
) {

    const container =
        document.getElementById(containerId);

    if (!container) {
        return;
    }

    const buttons =
        container.querySelectorAll('.hour-opt');

    const hiddenInput =
        document.getElementById(hiddenInputId);


    buttons.forEach(button => {

        button.addEventListener('click', () => {

            buttons.forEach(btn => {
                btn.classList.remove('active');
            });

            button.classList.add('active');


            const hours =
                parseInt(
                    button.dataset.hours,
                    10
                );


            if (hiddenInput) {
                hiddenInput.value = hours;
            }


            if (
                containerId ===
                'hsHoursContainer'
            ) {

                selectedHSHours = hours;

            } else {

                selectedUniHours = hours;

            }

        });

    });

}


setupHourButtons(
    'hsHoursContainer',
    'hsHours'
);

setupHourButtons(
    'uniHoursContainer',
    'uniHours'
);


// ============================================================
// MATHEMATICS PAPER TOGGLE
// ============================================================

if (hsSubject) {

    hsSubject.addEventListener(
        'change',
        () => {

            if (hsSubject.value === 'Maths') {

                if (mathPaperGroup) {

                    mathPaperGroup.classList.remove(
                        'hidden'
                    );

                }

            } else {

                if (mathPaperGroup) {

                    mathPaperGroup.classList.add(
                        'hidden'
                    );

                }

            }

        }
    );

}


// ============================================================
// WEEKEND RESTRICTION
// ============================================================

function restrictToWeekends() {

    if (!sessionDate) {
        return;
    }


    const today = new Date();

    const year =
        today.getFullYear();

    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, '0');

    const day =
        String(
            today.getDate()
        ).padStart(2, '0');


    sessionDate.min =
        `${year}-${month}-${day}`;


    sessionDate.addEventListener(
        'change',
        async () => {

            if (!sessionDate.value) {
                return;
            }


            const selectedDate =
                new Date(
                    sessionDate.value +
                    'T00:00:00'
                );


            const dayOfWeek =
                selectedDate.getDay();


            // Sunday = 0
            // Saturday = 6

            if (
                dayOfWeek !== 0 &&
                dayOfWeek !== 6
            ) {

                alert(
                    '📅 Tutoring is only available on weekends (Saturday and Sunday)!'
                );


                sessionDate.value = '';


                if (slotStatus) {

                    slotStatus.textContent = '';

                    slotStatus.className =
                        'status-message';

                }


                return;

            }


            if (slotStatus) {

                slotStatus.textContent =
                    '✅ Weekend slot selected!';

                slotStatus.className =
                    'status-message available';

            }


            // Check existing booking if time
            // has already been selected
            await checkSelectedSlot();

        }
    );

}


restrictToWeekends();


// ============================================================
// TIME CONVERSION
// ============================================================

function timeToMinutes(time) {

    if (!time) {
        return null;
    }


    const parts =
        time.split(':');


    const hours =
        parseInt(
            parts[0],
            10
        );

    const minutes =
        parseInt(
            parts[1],
            10
        );


    return (
        hours * 60 +
        minutes
    );

}


// ============================================================
// SESSION TIME RESTRICTION
// ============================================================
//
// Sessions are available from:
//
// 09:00 - 18:00
//
// Each individual tutoring session:
//
// 1.5 hours = 90 minutes
//
// Therefore:
//
// Earliest start = 09:00
// Latest start   = 16:30
//
// Example:
//
// 09:00 - 10:30  ✅
// 10:00 - 11:30  ✅
// 15:00 - 16:30  ✅
// 16:30 - 18:00  ✅
// 17:00 - 18:30  ❌
// 18:00 - 19:30  ❌
//
// ============================================================

function isValidSessionTime(time) {

    if (!time) {
        return false;
    }


    const startMinutes =
        timeToMinutes(time);


    if (startMinutes === null) {
        return false;
    }


    const openingTime =
        9 * 60; // 09:00


    const closingTime =
        18 * 60; // 18:00


    const sessionDuration =
        90; // 1.5 hours


    const endingMinutes =
        startMinutes +
        sessionDuration;


    return (
        startMinutes >= openingTime &&
        endingMinutes <= closingTime
    );

}


// ============================================================
// CHECK IF TWO 1.5-HOUR SESSIONS OVERLAP
// ============================================================
//
// Every tutoring session is:
//
// 1.5 hours = 90 minutes
//
// Example:
//
// Existing:
// 10:00 - 11:30
//
// New:
// 10:00 - 11:30
//
// ❌ Overlap
//
// New:
// 11:30 - 13:00
//
// ✅ No overlap
//
// ============================================================

function sessionsOverlap(
    existingStart,
    newStart
) {

    const SESSION_DURATION = 90;


    const existingStartMinutes =
        timeToMinutes(
            existingStart
        );


    const newStartMinutes =
        timeToMinutes(
            newStart
        );


    if (
        existingStartMinutes === null ||
        newStartMinutes === null
    ) {

        return false;

    }


    const existingEndMinutes =
        existingStartMinutes +
        SESSION_DURATION;


    const newEndMinutes =
        newStartMinutes +
        SESSION_DURATION;


    return (
        newStartMinutes <
        existingEndMinutes &&

        newEndMinutes >
        existingStartMinutes
    );

}


// ============================================================
// CHECK FIREBASE FOR DOUBLE BOOKING
// ============================================================

async function isSlotAlreadyBooked(
    date,
    time
) {

    try {

        const registrationsRef =
            collection(
                db,
                'registrations'
            );


        const snapshot =
            await getDocs(
                registrationsRef
            );


        for (
            const document
            of snapshot.docs
        ) {

            const booking =
                document.data();


            // Ignore rejected bookings

            if (
                booking.status ===
                'rejected'
            ) {

                continue;

            }


            // Ignore cancelled bookings

            if (
                booking.status ===
                'cancelled'
            ) {

                continue;

            }


            // Different date

            if (
                booking.preferredDate !==
                date
            ) {

                continue;

            }


            // No time

            if (
                !booking.preferredTime
            ) {

                continue;

            }


            // Check overlap

            if (
                sessionsOverlap(
                    booking.preferredTime,
                    time
                )
            ) {

                return true;

            }

        }


        return false;

    } catch (error) {

        console.error(
            'Error checking booking availability:',
            error
        );


        // Do not silently allow
        // a possible double booking

        throw error;

    }

}


// ============================================================
// CHECK SELECTED SLOT
// ============================================================

async function checkSelectedSlot() {

    if (
        !sessionDate ||
        !sessionTime ||
        !sessionDate.value ||
        !sessionTime.value
    ) {

        return;

    }


    const date =
        sessionDate.value;


    const time =
        sessionTime.value;


    // --------------------------------------------------------
    // CHECK SESSION TIME
    // --------------------------------------------------------

    if (
        !isValidSessionTime(time)
    ) {

        if (slotStatus) {

            slotStatus.textContent =
                '⏰ Sessions are available from 09:00 to 18:00. The latest starting time is 16:30.';

            slotStatus.className =
                'status-message booked';

        }

        return false;

    }


    if (slotStatus) {

        slotStatus.textContent =
            '⏳ Checking availability...';

        slotStatus.className =
            'status-message';

    }


    try {

        const booked =
            await isSlotAlreadyBooked(
                date,
                time
            );


        if (booked) {

            if (slotStatus) {

                slotStatus.textContent =
                    '❌ This time overlaps with another booking. Please choose another time.';

                slotStatus.className =
                    'status-message booked';

            }


            return false;

        }


        if (slotStatus) {

            slotStatus.textContent =
                '✅ This time slot is available!';

            slotStatus.className =
                'status-message available';

        }


        return true;

    } catch (error) {

        console.error(
            'Availability check failed:',
            error
        );


        if (slotStatus) {

            slotStatus.textContent =
                '⚠️ Unable to check availability. Please try again.';

            slotStatus.className =
                'status-message booked';

        }


        return false;

    }

}


// ============================================================
// CHECK AVAILABILITY WHEN TIME CHANGES
// ============================================================

if (sessionTime) {

    sessionTime.addEventListener(
        'change',
        async () => {

            if (!sessionTime.value) {
                return;
            }


            // Check 09:00 - 18:00

            if (
                !isValidSessionTime(
                    sessionTime.value
                )
            ) {

                alert(
                    '⏰ Sessions are available from 09:00 to 18:00. Since each session is 1.5 hours, the latest starting time is 16:30.'
                );


                sessionTime.value = '';


                if (slotStatus) {

                    slotStatus.textContent = '';

                    slotStatus.className =
                        'status-message';

                }


                return;

            }


            await checkSelectedSlot();

        }
    );

}


// ============================================================
// EMAILJS
// ============================================================

async function sendEmailViaFetch(
    templateParams,
    templateId
) {

    const serviceId =
        'service_3dup2ow';


    const publicKey =
        'DFnRe49nAHdnsZKQA';


    const url =
        'https://api.emailjs.com/api/v1.0/email/send';


    const payload = {

        service_id:
            serviceId,

        template_id:
            templateId,

        user_id:
            publicKey,

        template_params:
            templateParams

    };


    const response =
        await fetch(
            url,
            {

                method:
                    'POST',

                headers: {

                    'Content-Type':
                        'application/json'

                },

                body:
                    JSON.stringify(
                        payload
                    )

            }
        );


    if (!response.ok) {

        const text =
            await response.text();


        throw new Error(
            `EmailJS API error: ${response.status} ${text}`
        );

    }


    const text =
        await response.text();


    if (text !== 'OK') {

        throw new Error(
            `Unexpected response: ${text}`
        );

    }


    return {
        success: true
    };

}


// ============================================================
// FORM SUBMISSION
// ============================================================

if (form) {

    form.addEventListener(
        'submit',
        async (e) => {

            e.preventDefault();


            // ====================================================
            // BASIC INFORMATION
            // ====================================================

            const email =
                document
                    .getElementById('email')
                    ?.value
                    .trim();


            const title =
                document
                    .getElementById('title')
                    ?.value;


            const surname =
                document
                    .getElementById('surname')
                    ?.value
                    .trim();


            const sessionDateVal =
                sessionDate?.value;


            const sessionTimeVal =
                sessionTime?.value;


            // ====================================================
            // LEVEL
            // ====================================================

            const isHighSchool =
                highSchoolBtn &&
                highSchoolBtn.classList.contains(
                    'active'
                );


            const isUniversity =
                universityBtn &&
                universityBtn.classList.contains(
                    'active'
                );


            if (
                !isHighSchool &&
                !isUniversity
            ) {

                alert(
                    'Please select either High School or University.'
                );

                return;

            }


            // ====================================================
            // REQUIRED FIELDS
            // ====================================================

            if (
                !email ||
                !title ||
                !surname ||
                !sessionDateVal ||
                !sessionTimeVal
            ) {

                alert(
                    'Please fill in all required fields.'
                );

                return;

            }


            // ====================================================
            // WEEKEND CHECK
            // ====================================================

            const selectedDate =
                new Date(
                    sessionDateVal +
                    'T00:00:00'
                );


            const dayOfWeek =
                selectedDate.getDay();


            if (
                dayOfWeek !== 0 &&
                dayOfWeek !== 6
            ) {

                alert(
                    '📅 Tutoring is only available on weekends (Saturday and Sunday)!'
                );

                return;

            }


            // ====================================================
            // SESSION TIME CHECK
            // ====================================================

            if (
                !isValidSessionTime(
                    sessionTimeVal
                )
            ) {

                alert(
                    '⏰ Sessions are available from 09:00 to 18:00. Since each session is 1.5 hours, the latest starting time is 16:30.'
                );

                return;

            }


            // ====================================================
            // DOUBLE BOOKING CHECK
            // ====================================================

            try {

                const booked =
                    await isSlotAlreadyBooked(
                        sessionDateVal,
                        sessionTimeVal
                    );


                if (booked) {

                    alert(
                        '❌ This time slot is already booked or overlaps with another tutoring session. Please choose another time.'
                    );


                    if (slotStatus) {

                        slotStatus.textContent =
                            '❌ This time overlaps with another booking. Please choose another time.';

                        slotStatus.className =
                            'status-message booked';

                    }


                    return;

                }

            } catch (error) {

                console.error(
                    'Availability check failed:',
                    error
                );


                alert(
                    '⚠️ We could not verify the availability of this time slot. Please try again.'
                );


                return;

            }


            // ====================================================
            // BOOKING ID
            // ====================================================

            const bookingId =
                'BK' +
                Date.now()
                    .toString(36)
                    .toUpperCase();


            let totalWeekly = 0;


            // ====================================================
            // BASIC REGISTRATION DATA
            // ====================================================

            let registrationData = {

                bookingId,

                email,

                title,

                surname,

                preferredDate:
                    sessionDateVal,

                preferredTime:
                    sessionTimeVal,

                status:
                    'pending_approval',

                registrationTimestamp:
                    serverTimestamp(),

                createdAt:
                    new Date().toISOString()

            };


            // ====================================================
            // HIGH SCHOOL
            // ====================================================

            if (isHighSchool) {

                const hsGrade =
                    grade?.value;


                const subject =
                    hsSubject?.value;


                const topics =
                    document
                        .getElementById(
                            'hsTopics'
                        )
                        ?.value
                        .trim() ||
                    'Not specified';


                const selectedPaper =
                    document
                        .querySelector(
                            'input[name="paper"]:checked'
                        )
                        ?.value ||
                    'Not selected';


                const hours =
                    parseInt(
                        document
                            .getElementById(
                                'hsHours'
                            )
                            ?.value ||
                        2,
                        10
                    );


                if (
                    !hsGrade ||
                    !subject
                ) {

                    alert(
                        'Please select Grade and Subject.'
                    );

                    return;

                }


                // ------------------------------------------------
                // ORIGINAL PRICING
                // ------------------------------------------------

                totalWeekly =
                    Math.round(
                        (50 / 1.5) *
                        hours
                    );


                registrationData.educationLevel =
                    'high school';


                registrationData.grade =
                    hsGrade;


                registrationData.subject =
                    subject;


                registrationData.mathPaper =
                    subject === 'Maths'
                        ? selectedPaper
                        : null;


                registrationData.topics =
                    topics;


                registrationData.hoursPerWeek =
                    hours;


                registrationData.totalWeekly =
                    totalWeekly;


                registrationData.ratePerSession =
                    50;

            }


            // ====================================================
            // UNIVERSITY
            // ====================================================

            else {

                const uniYear =
                    document
                        .getElementById(
                            'uniYear'
                        )
                        ?.value;


                const topics =
                    document
                        .getElementById(
                            'uniTopics'
                        )
                        ?.value
                        .trim() ||
                    'Not specified';


                const hours =
                    parseInt(
                        document
                            .getElementById(
                                'uniHours'
                            )
                            ?.value ||
                        2,
                        10
                    );


                if (!uniYear) {

                    alert(
                        'Please select Year of Study.'
                    );

                    return;

                }


                // ------------------------------------------------
                // ORIGINAL PRICING
                // ------------------------------------------------

                totalWeekly =
                    Math.round(
                        (75 / 1.5) *
                        hours
                    );


                registrationData.educationLevel =
                    'university';


                registrationData.universityYear =
                    uniYear;


                registrationData.physicsTopic =
                    topics;


                registrationData.hoursPerWeek =
                    hours;


                registrationData.totalWeekly =
                    totalWeekly;


                registrationData.ratePerSession =
                    75;

            }


            // ====================================================
            // EMAIL TO TUTOR
            // ====================================================

            const tutorEmailParams = {

                to_email:
                    'nqumakhweathenkosi@gmail.com',

                fullName:
                    `${title} ${surname}`,

                email:
                    email,

                educationLevel:
                    isHighSchool
                        ? 'High School'
                        : 'University',

                subject:
                    registrationData.subject ||
                    registrationData.physicsTopic ||
                    'N/A',

                topics:
                    registrationData.topics ||
                    registrationData.physicsTopic ||
                    'N/A',

                preferredDate:
                    sessionDateVal,

                preferredTime:
                    sessionTimeVal,

                hoursPerWeek:
                    registrationData.hoursPerWeek,

                totalWeekly:
                    totalWeekly,

                bookingId:
                    bookingId

            };


            // ====================================================
            // DISABLE SUBMIT WHILE PROCESSING
            // ====================================================

            const submitButton =
                form.querySelector(
                    'button[type="submit"]'
                );


            if (submitButton) {

                submitButton.disabled =
                    true;


                submitButton.innerHTML =
                    '<i class="fas fa-spinner fa-spin"></i> Sending Request...';

            }


            // ====================================================
            // SEND EMAIL TO TUTOR
            // ====================================================

            try {

                await sendEmailViaFetch(
                    tutorEmailParams,
                    'template_fhh0z0l'
                );


                console.log(
                    '✅ Email sent to tutor'
                );

            } catch (error) {

                console.error(
                    'Email error:',
                    error
                );


                alert(
                    'The booking was saved, but the email notification could not be sent. The tutor will be notified manually.'
                );

            }


            // ====================================================
            // SAVE BOOKING TO FIREBASE
            // ====================================================

            try {

                await addDoc(
                    collection(
                        db,
                        'registrations'
                    ),
                    registrationData
                );


                console.log(
                    '✅ Booking saved to Firebase'
                );

            } catch (error) {

                console.error(
                    'Firebase error:',
                    error
                );


                alert(
                    'There was an issue saving your booking. Please contact the tutor directly.'
                );


                if (submitButton) {

                    submitButton.disabled =
                        false;


                    submitButton.innerHTML =
                        '<i class="fas fa-paper-plane"></i> Send Booking Request';

                }


                return;

            }


            // ====================================================
            // SUCCESS MODAL
            // ====================================================

            const bookingIdDisplay =
                document.getElementById(
                    'bookingIdDisplay'
                );


            if (bookingIdDisplay) {

                bookingIdDisplay.textContent =
                    bookingId;

            }


            const modal =
                document.getElementById(
                    'successModal'
                );


            if (modal) {

                modal.classList.remove(
                    'hidden'
                );

            }


            // ====================================================
            // RESET FORM
            // ====================================================

            form.reset();


            if (highSchoolForm) {

                highSchoolForm.classList.add(
                    'hidden'
                );

            }


            if (universityForm) {

                universityForm.classList.add(
                    'hidden'
                );

            }


            if (highSchoolBtn) {

                highSchoolBtn.classList.remove(
                    'active'
                );

            }


            if (universityBtn) {

                universityBtn.classList.remove(
                    'active'
                );

            }


            if (mathPaperGroup) {

                mathPaperGroup.classList.add(
                    'hidden'
                );

            }


            if (slotStatus) {

                slotStatus.textContent =
                    '';

                slotStatus.className =
                    'status-message';

            }


            // ====================================================
            // RESTORE DEFAULT HOURS
            // ====================================================

            selectedHSHours = 2;
            selectedUniHours = 2;


            document
                .querySelectorAll(
                    '.hour-opt'
                )
                .forEach(button => {

                    button.classList.remove(
                        'active'
                    );

                });


            document
                .querySelectorAll(
                    '.hour-opt[data-hours="2"]'
                )
                .forEach(button => {

                    button.classList.add(
                        'active'
                    );

                });


            // ====================================================
            // RESTORE SUBMIT BUTTON
            // ====================================================

            if (submitButton) {

                submitButton.disabled =
                    false;


                submitButton.innerHTML =
                    '<i class="fas fa-paper-plane"></i> Send Booking Request';

            }

        }
    );

}


// ============================================================
// CLOSE SUCCESS MODAL
// ============================================================

const closeModalBtn =
    document.getElementById(
        'closeModalBtn'
    );


if (closeModalBtn) {

    closeModalBtn.addEventListener(
        'click',
        () => {

            const modal =
                document.getElementById(
                    'successModal'
                );


            if (modal) {

                modal.classList.add(
                    'hidden'
                );

            }

        }
    );

}


// ============================================================
// CLICK OUTSIDE MODAL TO CLOSE
// ============================================================

const modal =
    document.getElementById(
        'successModal'
    );


if (modal) {

    modal.addEventListener(
        'click',
        (e) => {

            if (e.target === modal) {

                modal.classList.add(
                    'hidden'
                );

            }

        }
    );

}


// ============================================================
// READY
// ============================================================

console.log(
    '✅ TutorConnect ready'
);

console.log(
    '✅ High School / University toggle enabled'
);

console.log(
    '✅ Weekend restriction enabled'
);

console.log(
    '✅ Session availability: 09:00–18:00'
);

console.log(
    '✅ Latest session start: 16:30'
);

console.log(
    '✅ 1.5-hour double-booking protection enabled'
);

console.log(
    '✅ 2, 3 and 4 hours per week options preserved'
);

console.log(
    '✅ Existing pricing preserved'
);