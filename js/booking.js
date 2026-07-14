// Room selection + reservation/contact form handling.
// This is a demo: submissions are validated against the (simulated) synced
// availability data and then just logged to localStorage + shown as a
// success message — nothing is emailed or charged. See README for how to
// wire a real form backend (Formspree/EmailJS/your own endpoint).

document.addEventListener('DOMContentLoaded', () => {
  initRoomListAndCalendar();
  initBookingForm();
  initContactForm();
});

function initRoomListAndCalendar() {
  const roomListEl = document.getElementById('roomList');
  const roomSelectEl = document.getElementById('bRoom');
  if (!roomListEl || !window.AVAILABILITY_DATA) return;

  const rooms = window.AVAILABILITY_DATA.rooms;

  roomListEl.innerHTML = rooms.map(r => `
    <div class="room-card" data-room="${r.id}">
      <div class="photo-placeholder"><span class="ph-icon">🛏️</span><span class="ph-label">Room photo coming soon</span></div>
      <div class="body">
        <h3>${r.name}</h3>
        <p>${r.blurb}</p>
        <div class="room-tags"><span>${r.maxGuests} guests max</span></div>
        <button type="button" class="btn btn-outline-dark btn-block room-select-btn" data-room="${r.id}">Select this room</button>
      </div>
    </div>
  `).join('');

  roomSelectEl.innerHTML = rooms.map(r => `<option value="${r.id}">${r.name} (up to ${r.maxGuests} guests)</option>`).join('');

  function selectRoom(roomId) {
    window.CottageCalendar.setRoom(roomId);
    roomSelectEl.value = roomId;
    roomListEl.querySelectorAll('.room-card').forEach(card => {
      card.style.outline = card.dataset.room === roomId ? '2px solid var(--terracotta)' : 'none';
    });
    document.querySelector('.calendar-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  roomListEl.querySelectorAll('.room-select-btn').forEach(btn => {
    btn.addEventListener('click', () => selectRoom(btn.dataset.room));
  });

  roomSelectEl.addEventListener('change', () => selectRoom(roomSelectEl.value));

  window.CottageCalendar.init({
    onChange: (start, end, room) => {
      const checkInEl = document.getElementById('bCheckIn');
      const checkOutEl = document.getElementById('bCheckOut');
      const guestsEl = document.getElementById('bGuests');
      const summaryEl = document.getElementById('bookingSummary');

      if (checkInEl) checkInEl.value = start || '';
      if (checkOutEl) checkOutEl.value = end || '';
      if (guestsEl && room) guestsEl.max = room.maxGuests;

      if (summaryEl) {
        if (start && end && room) {
          const nights = Math.round((new Date(end) - new Date(start)) / 86400000);
          summaryEl.style.display = 'block';
          summaryEl.textContent = `${room.name} · ${start} → ${end} · ${nights} night${nights === 1 ? '' : 's'}`;
        } else {
          summaryEl.style.display = 'none';
        }
      }
    }
  });

  // Default to the first room selected so the calendar isn't blank.
  if (rooms.length) selectRoom(rooms[0].id);
}

function initBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const roomId = document.getElementById('bRoom').value;
    const room = (window.CottageCalendar.getRooms() || []).find(r => r.id === roomId);
    const checkIn = document.getElementById('bCheckIn').value;
    const checkOut = document.getElementById('bCheckOut').value;

    if (!checkIn || !checkOut) {
      alert('Please select your check-in and check-out dates on the calendar first.');
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      alert('Check-out must be after check-in.');
      return;
    }

    const extras = Array.from(form.querySelectorAll('input[name="extra"]:checked')).map(i => i.value);

    const submission = {
      type: 'reservation-request',
      submittedAt: new Date().toISOString(),
      room: room ? room.name : roomId,
      checkIn, checkOut,
      guests: document.getElementById('bGuests').value,
      name: document.getElementById('bName').value,
      email: document.getElementById('bEmail').value,
      phone: document.getElementById('bPhone').value,
      extras,
      notes: document.getElementById('bNotes').value
    };

    saveSubmission(submission);

    const fieldsEl = document.getElementById('bookingFields');
    const successEl = document.getElementById('bookingSuccess');

    document.getElementById('successRoom').textContent = submission.room;
    document.getElementById('successDates').textContent = `Requested: ${checkIn} → ${checkOut} for ${submission.guests} guest(s).`;
    fieldsEl.style.display = 'none';
    successEl.classList.add('show');
  });

  document.getElementById('bookAnotherBtn').addEventListener('click', () => {
    const roomId = document.getElementById('bRoom').value;
    form.reset();
    document.getElementById('bRoom').value = roomId;
    window.CottageCalendar.setRoom(roomId);
    document.getElementById('bookingFields').style.display = 'block';
    document.getElementById('bookingSuccess').classList.remove('show');
  });
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('cName').value;

    saveSubmission({
      type: 'contact-message',
      submittedAt: new Date().toISOString(),
      name,
      email: document.getElementById('cEmail').value,
      phone: document.getElementById('cPhone').value,
      subject: document.getElementById('cSubject').value,
      message: document.getElementById('cMessage').value
    });

    document.getElementById('contactSuccessName').textContent = name || 'there';
    document.getElementById('contactFields').style.display = 'none';
    document.getElementById('contactSuccess').classList.add('show');
  });
}

function saveSubmission(entry) {
  try {
    const key = 'cinnamonCottageSubmissions';
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.push(entry);
    localStorage.setItem(key, JSON.stringify(existing));
    console.info('[Cinnamon Cottage demo] Saved submission locally:', entry);
  } catch (err) {
    console.warn('Could not save submission to localStorage', err);
  }
}
