// Availability calendar widget for reserve.html.
// Reads window.AVAILABILITY_DATA (data/availability.js) and exposes
// window.CottageCalendar for booking.js to drive room selection and
// read back the chosen date range.

(function () {
  const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  let rooms = [];
  let currentRoom = null;
  let viewYear, viewMonth; // 0-indexed month
  let selectedStart = null; // ISO string
  let selectedEnd = null;   // ISO string
  let onChange = () => {};

  let gridEl, monthLabelEl, roomLabelEl, prevBtn, nextBtn, syncNoteEl;

  function toISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  function parseISO(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }
  function todayISO() {
    return toISO(startOfDay(new Date()));
  }

  function isBlocked(iso, room) {
    if (!room) return false;
    return room.blocked.some(([s, e]) => iso >= s && iso < e);
  }

  function rangeIsFree(startIso, endIso, room) {
    let cursor = parseISO(startIso);
    const end = parseISO(endIso);
    while (cursor < end) {
      if (isBlocked(toISO(cursor), room)) return false;
      cursor.setDate(cursor.getDate() + 1);
    }
    return true;
  }

  function render() {
    if (!gridEl) return;
    monthLabelEl.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;
    roomLabelEl.textContent = currentRoom ? `${currentRoom.name} — availability` : 'Select a room above';

    let html = DOW.map(d => `<div class="dow">${d}</div>`).join('');

    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const today = todayISO();

    for (let i = 0; i < startOffset; i++) {
      html += `<div class="day empty"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(viewYear, viewMonth, d);
      const iso = toISO(dateObj);
      const classes = ['day'];

      if (iso < today) {
        classes.push('past');
      } else if (isBlocked(iso, currentRoom)) {
        classes.push('blocked');
      } else {
        classes.push('available');
      }

      if (selectedStart && iso === selectedStart) classes.push('selected');
      if (selectedEnd && iso === selectedEnd) classes.push('selected');
      if (selectedStart && selectedEnd && iso > selectedStart && iso < selectedEnd) classes.push('in-range');

      html += `<div class="${classes.join(' ')}" data-date="${iso}">${d}</div>`;
    }

    gridEl.innerHTML = html;

    gridEl.querySelectorAll('.day.available, .day.selected, .day.in-range').forEach(cell => {
      cell.addEventListener('click', () => handleDayClick(cell.dataset.date));
    });
  }

  function handleDayClick(iso) {
    if (!currentRoom) return;

    if (!selectedStart || (selectedStart && selectedEnd)) {
      selectedStart = iso;
      selectedEnd = null;
    } else if (iso <= selectedStart) {
      selectedStart = iso;
      selectedEnd = null;
    } else if (rangeIsFree(selectedStart, iso, currentRoom)) {
      selectedEnd = iso;
    } else {
      // Range would cross a blocked date — restart selection here instead.
      selectedStart = iso;
      selectedEnd = null;
    }

    render();
    onChange(selectedStart, selectedEnd, currentRoom);
  }

  function setRoom(roomId) {
    currentRoom = rooms.find(r => r.id === roomId) || null;
    selectedStart = null;
    selectedEnd = null;
    render();
    onChange(selectedStart, selectedEnd, currentRoom);
  }

  function setMonth(offset) {
    viewMonth += offset;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    render();
  }

  function init(opts) {
    const data = window.AVAILABILITY_DATA || { rooms: [], lastSynced: null };
    rooms = data.rooms;

    gridEl = document.getElementById('calendarGrid');
    monthLabelEl = document.getElementById('calMonthLabel');
    roomLabelEl = document.getElementById('calRoomLabel');
    prevBtn = document.getElementById('calPrev');
    nextBtn = document.getElementById('calNext');
    syncNoteEl = document.getElementById('syncNote');
    if (!gridEl) return;

    onChange = opts && opts.onChange ? opts.onChange : () => {};

    const now = new Date();
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();

    prevBtn.addEventListener('click', () => setMonth(-1));
    nextBtn.addEventListener('click', () => setMonth(1));

    if (syncNoteEl && data.lastSynced) {
      const synced = new Date(data.lastSynced);
      syncNoteEl.textContent = `Synced with Airbnb calendar — last updated ${synced.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}`;
    }

    render();
  }

  window.CottageCalendar = { init, setRoom, getRooms: () => rooms };
})();
