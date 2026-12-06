
(function () {
  'use strict';

  var DB_KEY = 'nexora_demo_v2';

  function readDB() {
    try {
      var raw = localStorage.getItem(DB_KEY) ||
        localStorage.getItem('nexora_demo_v1');

      if (!raw) return null;

      var db = JSON.parse(raw);
      db.listings = Array.isArray(db.listings) ? db.listings : [];
      db.bag = Array.isArray(db.bag) ? db.bag : [];
      db.sellerProfiles = db.sellerProfiles || {};

      return db;
    } catch (error) {
      console.error('NEXORA data error:', error);
      return null;
    }
  }

  function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function sellerKey(name) {
    return String(name || '').trim().toLowerCase();
  }

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function money(value) {
    return '₹' + Number(value || 0).toLocaleString('en-IN');
  }

  function renderSellerContacts() {
    var db = readDB();
    var panel = document.querySelector('#adminPanel');

    if (!db || !panel) return;

    var sellers = Array.from(new Set(
      db.listings.map(function (product) {
        return product.seller;
      }).filter(Boolean)
    ));

    if (!sellers.length) {
      panel.innerHTML =
        '<h2>Seller WhatsApp Contacts</h2>' +
        '<p>No approved sellers found. Approve a seller first.</p>';
      return;
    }

    var html =
      '<h2>Seller-wise WhatsApp Ordering</h2>' +
      '<p class="form-note">Enter each seller WhatsApp number with country code. Example: 919876543210.</p>';

    sellers.forEach(function (name) {
      var key = sellerKey(name);
      var profile = db.sellerProfiles[key] || {};

      var firstProduct = db.listings.find(function (product) {
        return sellerKey(product.seller) === key;
      });

      var phone = profile.phone ||
        (firstProduct && firstProduct.sellerPhone) || '';

      var enabled = profile.enabled !== false;

      var count = db.listings.filter(function (product) {
        return sellerKey(product.seller) === key;
      }).length;

      html +=
        '<div class="admin-item">' +
          '<div class="grow"><b>' + escapeHTML(name) + '</b>' +
            '<small>' + count + ' product(s)</small></div>' +
          '<label style="min-width:190px;flex:1">WhatsApp number' +
            '<input type="tel" inputmode="tel" data-seller-phone="' +
            escapeHTML(key) + '" value="' +
            escapeHTML(phone) + '" placeholder="919876543210"></label>' +
          '<label class="check-line" style="margin:0">' +
            '<input type="checkbox" data-seller-active="' +
            escapeHTML(key) + '"' +
            (enabled ? ' checked' : '') + '> Active</label>' +
          '<button class="approve" type="button" data-save-seller="' +
            escapeHTML(key) + '">Save</button>' +
        '</div>';
    });

    html += '<p class="form-note">Saving updates all existing products belonging to that seller.</p>';

    panel.innerHTML = html;
  }

  function saveSeller(key) {
    var db = readDB();

    if (!db) {
      alert('NEXORA data could not be loaded. Open the app and try again.');
      return;
    }

    var phoneInput = document.querySelector(
      '[data-seller-phone="' + key + '"]'
    );

    var activeInput = document.querySelector(
      '[data-seller-active="' + key + '"]'
    );

    var phone = phoneInput
      ? phoneInput.value.trim().replace(/\s+/g, '')
      : '';

    var enabled = activeInput ? activeInput.checked : true;
    var digits = phone.replace(/\D/g, '');

    if (enabled && (digits.length < 11 || digits.length > 15)) {
      alert('Enter WhatsApp number with country code. India example: 919876543210.');

      if (phoneInput) phoneInput.focus();
      return;
    }

    var product = db.listings.find(function (item) {
      return sellerKey(item.seller) === key;
    });

    var sellerName = product ? product.seller : key;

    db.sellerProfiles[key] = {
      name: sellerName,
      phone: phone,
      enabled: enabled
    };

    db.listings.forEach(function (item) {
      if (sellerKey(item.seller) === key) {
        item.sellerPhone = enabled ? phone : '';
      }
    });

    saveDB(db);

    alert('Seller WhatsApp number saved.');
    location.reload();
  }

  function getBagGroups() {
    var db = readDB();
    var groups = {};

    if (!db) return [];

    db.bag.forEach(function (entry) {
      var id = typeof entry === 'number' ? entry : entry.id;

      var quantity = typeof entry === 'number'
        ? 1
        : Math.max(1, Number(entry.qty) || 1);

      var product = db.listings.find(function (item) {
        return Number(item.id) === Number(id);
      });

      if (!product) return;

      var key = sellerKey(product.seller);
      var profile = db.sellerProfiles[key] || {};

      var phone = profile.enabled === false
        ? ''
        : (profile.phone || product.sellerPhone || '');

      if (!groups[key]) {
        groups[key] = {
          seller: product.seller || 'Seller',
          phone: phone,
          items: []
        };
      }

      groups[key].items.push({
        product: product,
        quantity: quantity
      });
    });

    return Object.keys(groups).map(function (key) {
      return groups[key];
    });
  }

  function buildMessage(group) {
    var total = 0;

    var lines = group.items.map(function (entry) {
      var subtotal =
        Number(entry.product.price || 0) * entry.quantity;

      total += subtotal;

      return entry.product.name +
        ' x ' + entry.quantity +
        ' = ' + money(subtotal);
    });

    return 'Hello ' + group.seller +
      ', I would like to order through NEXORA:\n' +
      lines.join('\n') +
      '\nSeller subtotal: ' + money(total) +
      '\nPlease confirm availability and delivery details.';
  }

  function showSellerOrderLinks() {
    var groups = getBagGroups();
    var root = document.querySelector('#modalRoot');

    if (!root) {
      alert('NEXORA modal area (#modalRoot) was not found.');
      return;
    }

    if (!groups.length) {
      alert('Your shopping bag is empty.');
      return;
    }

    var html =
      '<div class="modal-backdrop"><div class="modal">' +
        '<h2>Order from each seller</h2>' +
        '<p class="form-note">Each seller receives only their own products and subtotal.</p>';

    groups.forEach(function (group) {
      var digits = String(group.phone || '').replace(/\D/g, '');

      var subtotal = group.items.reduce(function (sum, entry) {
        return sum +
          Number(entry.product.price || 0) * entry.quantity;
      }, 0);

      html +=
        '<div class="admin-item"><div class="grow"><b>' +
          escapeHTML(group.seller) + '</b><small>' +
          group.items.length + ' product(s) · ' + money(subtotal) + '</small>' +
          (digits.length < 11
            ? '<small style="color:#b42318">WhatsApp number not configured.</small>'
            : '') +
        '</div>' +
        (digits.length >= 11
          ? '<a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/' +
            digits + '?text=' + encodeURIComponent(buildMessage(group)) +
            '">Open WhatsApp</a>'
          : '<span class="form-note">Ask Admin to add this number.</span>') +
        '</div>';
    });

    html +=
      '<div class="modal-actions"><button class="reject" id="closeSellerOrderLinks">Close</button></div>' +
      '</div></div>';

    root.innerHTML = html;

    var closeButton = root.querySelector('#closeSellerOrderLinks');

    if (closeButton) {
      closeButton.onclick = function () {
        root.innerHTML = '';
      };
    }

    var backdrop = root.querySelector('.modal-backdrop');

    if (backdrop) {
      backdrop.onclick = function (event) {
        if (event.target === backdrop) {
          root.innerHTML = '';
        }
      };
    }
  }

  document.addEventListener('click', function (event) {
    var target = event.target;

    if (!target || !target.closest) return;

    var saveButton = target.closest('[data-save-seller]');

    if (saveButton) {
      event.preventDefault();
      event.stopImmediatePropagation();

      saveSeller(saveButton.getAttribute('data-save-seller'));
      return;
    }

    if (target.closest('[data-admin-tab="sellers"]')) {
      window.setTimeout(renderSellerContacts, 0);
      return;
    }

    if (target.closest('#bagSellerWA')) {
      event.preventDefault();
      event.stopImmediatePropagation();

      showSellerOrderLinks();
    }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    var sellersTab = document.querySelector(
      '[data-admin-tab="sellers"].selected'
    );

    if (sellersTab) renderSellerContacts();
  });

})();
