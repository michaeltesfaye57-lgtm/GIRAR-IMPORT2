const loginForm    = document.getElementById('login-form');
const loginView    = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const errorMessage = document.getElementById('error-message');
const passwordInput = document.getElementById('password');

let unsubscribeBookings = null; // holds Firestore listener so we can detach on logout

// ── AUTH ──────────────────────────────────────────────
loginForm?.addEventListener('submit', function(e) {
    e.preventDefault();
    const pwd = passwordInput.value;
    const btn = loginForm.querySelector('button');
    const originalContent = btn.innerHTML;
    btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin text-xl"></i> Authenticating...';
    btn.disabled = true;

    setTimeout(() => {
        if (pwd === 'miky@1216') {
            errorMessage.classList.add('hidden');
            passwordInput.classList.remove('border-status-danger', 'text-status-danger');
            loginView.classList.add('opacity-0', 'pointer-events-none');
            setTimeout(() => {
                loginView.classList.add('hidden');
                dashboardView.classList.remove('hidden', 'opacity-0');
                dashboardView.classList.add('flex');
                setTimeout(() => initFirestore(), 50);
            }, 500);
        } else {
            errorMessage.classList.remove('hidden');
            passwordInput.classList.add('border-status-danger', 'text-status-danger');
            passwordInput.value = '';
            passwordInput.focus();
            btn.innerHTML = originalContent;
            btn.disabled = false;
            loginForm.classList.add('animate-[shake_0.5s_ease-in-out]');
            setTimeout(() => loginForm.classList.remove('animate-[shake_0.5s_ease-in-out]'), 500);
        }
    }, 800);
});

function logout() {
    if (unsubscribeBookings) { unsubscribeBookings(); unsubscribeBookings = null; }
    dashboardView.classList.add('opacity-0');
    setTimeout(() => {
        dashboardView.classList.remove('flex');
        dashboardView.classList.add('hidden');
        loginView.classList.remove('hidden');
        setTimeout(() => {
            loginView.classList.remove('opacity-0', 'pointer-events-none');
            passwordInput.value = '';
            errorMessage.classList.add('hidden');
            passwordInput.classList.remove('border-status-danger', 'text-status-danger');
            const btn = loginForm.querySelector('button');
            btn.innerHTML = 'Authenticate <i class="ph-bold ph-arrow-right"></i>';
            btn.disabled = false;
        }, 50);
    }, 500);
}

// ── FIRESTORE REAL-TIME LISTENER ──────────────────────
function initFirestore() {
    if (typeof db === 'undefined') return;
    const tbody   = document.getElementById('bookings-tbody');
    const counter = document.getElementById('booking-count');
    
    if (!tbody || !counter) return;

    unsubscribeBookings = db.collection('bookings')
        .orderBy('timestamp', 'desc')
        .onSnapshot(snapshot => {
            const count = snapshot.size;
            counter.textContent = count + ' booking' + (count !== 1 ? 's' : '') + ' total';

            if (count === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="6" class="px-6 py-20 text-center">
                            <div class="flex flex-col items-center gap-4">
                                <div class="w-20 h-20 rounded-full bg-slate-800/60 border border-slate-700 flex items-center justify-center">
                                    <i class="ph ph-calendar-slash text-4xl text-slate-500"></i>
                                </div>
                                <div>
                                    <p class="text-white font-semibold text-base font-heading">No bookings yet</p>
                                    <p class="text-slate-500 text-sm mt-1 font-light">Booking requests submitted from the site will appear here.</p>
                                </div>
                            </div>
                        </td>
                    </tr>`;
                return;
            }

            tbody.innerHTML = '';
            snapshot.forEach(doc => {
                const d = doc.data();
                const shortId = '#' + doc.id.slice(0, 8).toUpperCase();
                const dateStr = d.date ? new Date(d.date + 'T00:00:00').toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '—';
                const initials = (d.name || '?').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
                const typeLabel = { corporate:'Corporate', family:'Family', individual:'Individual', vip:'VIP Member' }[d.type] || d.type || '—';

                const statusColors = {
                    'Pending':   'bg-status-warning/10 text-status-warning border-status-warning/20',
                    'Confirmed': 'bg-status-success/10 text-status-success border-status-success/20',
                    'Cancelled': 'bg-status-danger/10 text-status-danger border-status-danger/20'
                };
                const dotColors = {
                    'Pending':   'bg-status-warning',
                    'Confirmed': 'bg-status-success shadow-[0_0_5px_rgba(16,185,129,1)]',
                    'Cancelled': 'bg-status-danger'
                };
                const status = d.status || 'Pending';

                tbody.innerHTML += `
                    <tr class="hover:bg-slate-800/40 transition-colors group">
                        <td class="px-6 py-4 text-white font-mono text-xs">${shortId}</td>
                        <td class="px-6 py-4">
                            <div class="flex items-center gap-3">
                                <div class="w-9 h-9 rounded-full bg-brand-gold/20 text-brand-gold flex items-center justify-center font-bold text-xs border border-brand-gold/30">${initials}</div>
                                <div>
                                    <span class="text-white block">${d.name || '—'}</span>
                                    <span class="text-[11px] text-slate-500 font-normal">${typeLabel}</span>
                                </div>
                            </div>
                        </td>
                        <td class="px-6 py-4">
                            <span class="block text-slate-300 text-xs"><i class="ph ph-envelope-simple text-slate-500 mr-1"></i>${d.email || '—'}</span>
                            <span class="block text-slate-500 text-[11px] mt-0.5"><i class="ph ph-phone text-slate-600 mr-1"></i>${d.phone || '—'}</span>
                        </td>
                        <td class="px-6 py-4 text-center">
                            <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-slate-300 text-xs border border-slate-700">${d.guests || '—'}</span>
                        </td>
                        <td class="px-6 py-4 text-slate-400 text-xs">${dateStr}</td>
                        <td class="px-6 py-4">
                            <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusColors[status] || statusColors['Pending']}">
                                <span class="w-1.5 h-1.5 rounded-full inline-block ${dotColors[status] || dotColors['Pending']}"></span> ${status}
                            </span>
                        </td>
                    </tr>`;
            });
        }, err => {
            console.error('Firestore listen error:', err);
        });
}
