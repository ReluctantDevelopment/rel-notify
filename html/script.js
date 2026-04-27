window.notifs = {};

const NotificationSettings = {
    style: 'modern',
    position: 'top-right',
    animationSpeed: 'normal',
    defaultDuration: 2500,

    init() {
        this.load();
        this.apply();
        this.updateUI();
    },

    load() {
        try {
            const saved = localStorage.getItem('rel-notify-settings');
            if (saved) {
                const s = JSON.parse(saved);
                this.style = s.style || 'modern';
                this.position = s.position || 'top-right';
                this.animationSpeed = s.animationSpeed || 'normal';
                this.defaultDuration = s.defaultDuration || 2500;
            }
        } catch {
            this.resetToDefaults();
        }
    },

    save() {
        try {
            localStorage.setItem('rel-notify-settings', JSON.stringify({
                style: this.style,
                position: this.position,
                animationSpeed: this.animationSpeed,
                defaultDuration: this.defaultDuration
            }));
            this.apply();
        } catch {}
    },

    apply() {
        const styleClasses = 'style-modern style-classic style-minimal style-gaming style-glass style-neon';
        $('.notifymain').removeClass(styleClasses).addClass(`style-${this.style}`);

        const posClasses = 'position-top-left position-top-right position-bottom-left position-bottom-right position-center';
        const speedClasses = 'speed-slow speed-normal speed-fast';
        $('.notifymain')
            .removeClass(posClasses).addClass(`position-${this.position}`)
            .removeClass(speedClasses).addClass(`speed-${this.animationSpeed}`);
    },

    reset() {
        this.resetToDefaults();
        this.save();
        this.updateUI();
    },

    resetToDefaults() {
        this.style = 'modern';
        this.position = 'top-right';
        this.animationSpeed = 'normal';
        this.defaultDuration = 2500;
    },

    updateUI() {
        $('.style-option').removeClass('active');
        $(`.style-option[data-style="${this.style}"]`).addClass('active');
        $('#positionSelect').val(this.position);
        $('#animationSpeed').val(this.animationSpeed);
        $('#durationSlider').val(this.defaultDuration);
        $('#durationValue').text(formatDuration(this.defaultDuration));
    }
};

function formatDuration(ms) {
    return (ms / 1000).toFixed(1) + 's';
}

function CreateNotification(data) {
    const icons = {
        error: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="m15 9-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m9 9 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
        info: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M12 16v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
        success: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    };

    const typeMap = {
        error:   { cls: 'notifymain_item',  textCls: 'notifymain_item_text' },
        info:    { cls: 'notifymain_item2', textCls: 'notifymain_item_text2' },
        success: { cls: 'notifymain_item3', textCls: 'notifymain_item_text' }
    };

    const type = typeMap[data.ntype] || typeMap.info;
    const iconHtml = icons[data.ntype]
        ? `<div class="notifymain_item_icon">${icons[data.ntype]}</div>`
        : '';

    const $notification = $('<div>');
    $notification.html(`<div class="${type.cls}">${iconHtml}<div class="${type.textCls}">${data.ntext}</div></div>`);
    $notification.addClass('notification-enter');

    if (data.style) {
        Object.keys(data.style).forEach(css => $notification.css(css, data.style[css]));
    }

    return $notification;
}

function ShowNotif(data) {
    const duration = data.ntime != null ? data.ntime : NotificationSettings.defaultDuration;

    const show = ($n) => {
        $('.notifymain').append($n);
        setTimeout(() => $n.removeClass('notification-enter').addClass('notification-visible'), 10);
    };

    const hide = ($n, id) => {
        $n.addClass('notification-exit');
        setTimeout(() => {
            $n.remove();
            if (id != null) {
                clearTimeout(notifs[id]?.timer);
                delete notifs[id];
            }
        }, 300);
    };

    if (data.id != null) {
        if (!notifs[data.id]) {
            const $n = CreateNotification(data);
            show($n);
            notifs[data.id] = {
                notif: $n,
                timer: setTimeout(() => hide($n, data.id), duration)
            };
        } else {
            clearTimeout(notifs[data.id].timer);
            notifs[data.id].timer = setTimeout(() => hide(notifs[data.id].notif, data.id), duration);
        }
    } else {
        const $n = CreateNotification(data);
        show($n);
        setTimeout(() => hide($n, null), duration);
    }
}

function openSettings() {
    $('#settingsOverlay').addClass('active');
    NotificationSettings.updateUI();
}

function closeSettings() {
    $('#settingsOverlay').removeClass('active');
    $.post('https://rel-notify/closeSettings', JSON.stringify({}));
}

$(document).ready(function() {
    NotificationSettings.init();

    $('.style-option').on('click', function() {
        NotificationSettings.style = $(this).data('style');
        NotificationSettings.save();
        NotificationSettings.updateUI();
    });

    $('#positionSelect').on('change', function() {
        NotificationSettings.position = $(this).val();
        NotificationSettings.save();
    });

    $('#animationSpeed').on('change', function() {
        NotificationSettings.animationSpeed = $(this).val();
        NotificationSettings.save();
    });

    $('#durationSlider').on('input', function() {
        NotificationSettings.defaultDuration = parseInt($(this).val());
        $('#durationValue').text(formatDuration(NotificationSettings.defaultDuration));
        NotificationSettings.save();
    });

    $('#testBtn').on('click', function() {
        ShowNotif({ ntext: 'This is a test notification!', ntype: 'success' });
        ShowNotif({ ntext: 'Testing error notification', ntype: 'error' });
        ShowNotif({ ntext: 'Testing info notification', ntype: 'info' });
    });

    $('#resetBtn').on('click', function() {
        NotificationSettings.reset();
    });

    $('#settingsClose').on('click', closeSettings);

    $('#settingsOverlay').on('click', function(e) {
        if (e.target === this) closeSettings();
    });

    $(document).on('keydown', function(e) {
        if (e.key === 'Escape') closeSettings();
    });
});

$(window).on('load', function() {
    setTimeout(() => NotificationSettings.init(), 100);
});

window.addEventListener('message', function(event) {
    if (event.data?.action === 'notify') {
        ShowNotif(event.data.data);
    } else if (event.data?.action === 'openSettings') {
        openSettings();
    } else if (event.data?.action === 'closeSettings') {
        closeSettings();
    } else if (event.data?.message === 'notify') {
        ShowNotif(event.data);
    }
});
