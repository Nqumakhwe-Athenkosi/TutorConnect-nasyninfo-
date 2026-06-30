import { db, collection, addDoc, serverTimestamp } from './firebase-config.js';

// ========== DOM ELEMENTS ==========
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

let selectedHSEars = 2;
let selectedUniHours = 2;

// ========== TOGGLE BUTTONS ==========
function setActiveToggle(activeBtn, inactiveBtn) {
    activeBtn.classList.add('active');
    inactiveBtn.classList.remove('active');
}

highSchoolBtn.addEventListener('click', () => {
    setActiveToggle(highSchoolBtn, universityBtn);
    highSchoolForm.classList.remove('hidden');
    universityForm.classList.add('hidden');
});

universityBtn.addEventListener('click', () => {
    setActiveToggle(universityBtn, highSchoolBtn);
    universityForm.classList.remove('hidden');
    highSchoolForm.classList.add('hidden');
});

// ========== HOURS SELECTION ==========
function setupHourButtons(containerId, hiddenInputId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const buttons = container.querySelectorAll('.hour-opt');
    const hiddenInput = document.getElementById(hiddenInputId);
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const hours = btn.dataset.hours;
            if (hiddenInput) hiddenInput.value = hours;
            if (containerId === 'hsHoursContainer') {
                selectedHSEars = parseInt(hours);
            } else {
                selectedUniHours = parseInt(hours);
            }
        });
    });
}

setupHourButtons('hsHoursContainer', 'hsHours');
setupHourButtons('uniHoursContainer', 'uniHours');

// ========== SUBJECT TOGGLE ==========
hsSubject.addEventListener('change', () => {
    if (hsSubject.value === 'Maths') {
        mathPaperGroup.classList.remove('hidden');
    } else {
        mathPaperGroup.classList.add('hidden');
    }
});

// ========== WEEKEND RESTRICTION ==========
function restrictToWeekends() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    sessionDate.min = `${year}-${month}-${day}`;
    
    sessionDate.addEventListener('change', () => {
        const selectedDate = new Date(sessionDate.value);
        const dayOfWeek = selectedDate.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
            alert('📅 Tutoring is only available on weekends (Saturday and Sunday)!');
            sessionDate.value = '';
            if (slotStatus) slotStatus.textContent = '';
        } else {
            if (slotStatus) {
                slotStatus.textContent = '✅ Weekend slot selected!';
                slotStatus.className = 'status-message available';
            }
        }
    });
}

restrictToWeekends();

// ========== SEND EMAIL USING FETCH (NO EXTERNAL LIBRARY) ==========
async function sendEmailViaFetch(templateParams, templateId) {
    const serviceId = 'service_3dup2ow';
    const publicKey = 'DFnRe49nAHdnsZKQA';
    
    const url = 'https://api.emailjs.com/api/v1.0/email/send';
    
    const payload = {
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: templateParams
    };
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
        const text = await response.text();
        throw new Error(`EmailJS API error: ${response.status} ${text}`);
    }
    
    // EmailJS returns plain text "OK" on success, not JSON
    const text = await response.text();
    if (text !== 'OK') {
        throw new Error(`Unexpected response: ${text}`);
    }
    
    return { success: true };
}

// ========== FORM SUBMISSION ==========
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email')?.value.trim();
    const title = document.getElementById('title')?.value;
    const surname = document.getElementById('surname')?.value.trim();
    const sessionDateVal = sessionDate?.value;
    const sessionTimeVal = sessionTime?.value;
    
    const isHighSchool = highSchoolBtn.classList.contains('active');
    const isUniversity = universityBtn.classList.contains('active');
    
    if (!isHighSchool && !isUniversity) {
        alert('Please select either High School or University');
        return;
    }
    
    if (!email || !title || !surname || !sessionDateVal || !sessionTimeVal) {
        alert('Please fill in all required fields');
        return;
    }
    
    const selectedDate = new Date(sessionDateVal);
    const dayOfWeek = selectedDate.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        alert('📅 Tutoring is only available on weekends (Saturday and Sunday)!');
        return;
    }
    
    const bookingId = 'BK' + Date.now().toString(36).toUpperCase();
    let totalWeekly = 0;
    let registrationData = {
        bookingId, email, title, surname,
        preferredDate: sessionDateVal,
        preferredTime: sessionTimeVal,
        status: 'pending_approval',
        registrationTimestamp: serverTimestamp(),
        createdAt: new Date().toISOString()
    };
    
    if (isHighSchool) {
        const hsGrade = grade?.value;
        const subject = hsSubject?.value;
        const topics = document.getElementById('hsTopics')?.value || 'Not specified';
        const selectedPaper = document.querySelector('input[name="paper"]:checked')?.value || 'Not selected';
        const hours = parseInt(document.getElementById('hsHours')?.value || 2);
        
        if (!hsGrade || !subject) {
            alert('Please select Grade and Subject');
            return;
        }
        
        totalWeekly = Math.round((50 / 1.5) * hours);
        
        registrationData.educationLevel = 'high school';
        registrationData.grade = hsGrade;
        registrationData.subject = subject;
        registrationData.mathPaper = subject === 'Maths' ? selectedPaper : null;
        registrationData.topics = topics;
        registrationData.hoursPerWeek = hours;
        registrationData.totalWeekly = totalWeekly;
        registrationData.ratePerSession = 50;
        
    } else {
        const uniYear = document.getElementById('uniYear')?.value;
        const topics = document.getElementById('uniTopics')?.value || 'Not specified';
        const hours = parseInt(document.getElementById('uniHours')?.value || 2);
        
        if (!uniYear) {
            alert('Please select Year of Study');
            return;
        }
        
        totalWeekly = Math.round((75 / 1.5) * hours);
        
        registrationData.educationLevel = 'university';
        registrationData.universityYear = uniYear;
        registrationData.physicsTopic = topics;
        registrationData.hoursPerWeek = hours;
        registrationData.totalWeekly = totalWeekly;
        registrationData.ratePerSession = 75;
    }
    
    // Prepare email parameters for tutor
    const tutorEmailParams = {
        to_email: 'nqumakhweathenkosi@gmail.com',
        fullName: `${title} ${surname}`,
        email: email,
        educationLevel: isHighSchool ? 'High School' : 'University',
        subject: registrationData.subject || registrationData.physicsTopic || 'N/A',
        topics: registrationData.topics || registrationData.physicsTopic || 'N/A',
        preferredDate: sessionDateVal,
        preferredTime: sessionTimeVal,
        hoursPerWeek: registrationData.hoursPerWeek,
        totalWeekly: totalWeekly,
        bookingId: bookingId
    };
    
    // Send email using fetch
    try {
        await sendEmailViaFetch(tutorEmailParams, 'template_fhh0z0l');
        console.log('✅ Email sent to tutor via fetch');
    } catch (error) {
        console.error('Email error:', error);
        alert('The booking was saved, but the email notification could not be sent. The tutor will be notified manually.');
    }
    
    // Save to Firebase
    try {
        await addDoc(collection(db, 'registrations'), registrationData);
        console.log('✅ Saved to Firebase');
    } catch (error) {
        console.error('Firebase error:', error);
        alert('There was an issue saving your booking. Please contact the tutor directly.');
    }
    
    // Show success modal
    const bookingIdDisplay = document.getElementById('bookingIdDisplay');
    if (bookingIdDisplay) bookingIdDisplay.textContent = bookingId;
    const modal = document.getElementById('successModal');
    if (modal) modal.classList.remove('hidden');
    
    // Reset form
    form.reset();
    highSchoolForm.classList.add('hidden');
    universityForm.classList.add('hidden');
    highSchoolBtn.classList.remove('active');
    universityBtn.classList.remove('active');
    mathPaperGroup.classList.add('hidden');
    if (slotStatus) slotStatus.textContent = '';
});

// Close modal logic
const closeModalBtn = document.getElementById('closeModalBtn');
if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        const modal = document.getElementById('successModal');
        if (modal) modal.classList.add('hidden');
    });
}

const modal = document.getElementById('successModal');
if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
}

console.log('✅ TutorConnect ready (EmailJS via fetch, no external scripts)');