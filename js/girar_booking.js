async function handleBooking(e) {
    e.preventDefault();

    const btn = document.getElementById('book-btn');
    const txt = document.getElementById('book-text');
    const form = document.getElementById('booking-form');
    const successMsg = document.getElementById('success-msg');
    const errorMsg = document.getElementById('error-msg');

    // Gather form data
    const bookingData = {
        name:      document.getElementById('b-name').value.trim(),
        type:      document.getElementById('b-type').value,
        email:     document.getElementById('b-email').value.trim(),
        phone:     document.getElementById('b-phone').value.trim(),
        date:      document.getElementById('b-date').value,
        guests:    parseInt(document.getElementById('b-guests').value, 10),
        notes:     document.getElementById('b-notes').value.trim(),
        status:    'Pending',
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    };

    // Loading state
    btn.disabled = true;
    btn.classList.add('opacity-80', 'cursor-not-allowed');
    txt.textContent = 'Submitting...';
    errorMsg.classList.add('hidden');

    try {
        const docRef = await db.collection('bookings').add(bookingData);
        // Success
        document.getElementById('booking-id-display').textContent = '#' + docRef.id.slice(0, 8).toUpperCase();
        btn.classList.add('hidden');
        successMsg.classList.remove('hidden');
        form.reset();
    } catch (err) {
        console.error('Firestore error:', err);
        // Restore button and show error
        btn.disabled = false;
        btn.classList.remove('opacity-80', 'cursor-not-allowed');
        txt.textContent = 'Confirm Booking';
        errorMsg.classList.remove('hidden');
    }
}
