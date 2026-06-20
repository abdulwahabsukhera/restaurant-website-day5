// ========== MENU FILTER + SEARCH ==========
document.addEventListener('DOMContentLoaded', function() {
  
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-card');
  const searchInput = document.getElementById('searchInput');

  // Page load pe sab show - agar menu cards hain to
  if(menuCards.length > 0) {
    menuCards.forEach(card => card.style.display = 'block');
  }

  // Filter buttons - sirf menu page pe chalega
  if(filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const filter = btn.getAttribute('data-filter');
        
        menuCards.forEach(card => {
          if(filter === 'all' || card.getAttribute('data-category') === filter) {
            card.style.display = 'block';
          } else {
            card.style.display = 'none';
          }
        });
        
        if(searchInput) searchInput.value = '';
      });
    });
  }

  // Search - sirf menu page pe chalega
  if(searchInput) {
    searchInput.addEventListener('keyup', () => {
      const searchText = searchInput.value.toLowerCase();
      
      menuCards.forEach(card => {
        const dishName = card.querySelector('h3').textContent.toLowerCase();
        if(dishName.includes(searchText)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
      
      filterBtns.forEach(b => b.classList.remove('active'));
      if(document.querySelector('[data-filter="all"]')) {
        document.querySelector('[data-filter="all"]').classList.add('active');
      }
    });
  }

  // ========== CONTACT FORM VALIDATION ==========
  const contactForm = document.getElementById('contactForm');
  if(contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      document.querySelectorAll('.error').forEach(el => el.textContent = '');
      document.getElementById('successMsg').textContent = '';
      
      let isValid = true;
      
      const name = document.getElementById('name').value.trim();
      if(name === '') {
        document.getElementById('nameError').textContent = 'Name is required';
        isValid = false;
      } else if(name.length < 3) {
        document.getElementById('nameError').textContent = 'Name must be 3+ characters';
        isValid = false;
      }
      
      const email = document.getElementById('email').value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(email === '') {
        document.getElementById('emailError').textContent = 'Email is required';
        isValid = false;
      } else if(!emailRegex.test(email)) {
        document.getElementById('emailError').textContent = 'Enter valid email';
        isValid = false;
      }
      
      const subject = document.getElementById('subject').value.trim();
      if(subject === '') {
        document.getElementById('subjectError').textContent = 'Subject is required';
        isValid = false;
      }
      
      const message = document.getElementById('message').value.trim();
      if(message === '') {
        document.getElementById('messageError').textContent = 'Message is required';
        isValid = false;
      } else if(message.length < 10) {
        document.getElementById('messageError').textContent = 'Message must be 10+ characters';
        isValid = false;
      }
      
      if(isValid) {
        document.getElementById('successMsg').textContent = '✓ Message sent! We will contact you soon';
        contactForm.reset();
      }
    });
  }
});
// ========== ORDER SYSTEM ==========
const orderForm = document.getElementById('orderForm');
if(orderForm) {
  orderForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    document.querySelectorAll('.error').forEach(el => el.textContent = '');
    document.getElementById('orderSuccess').textContent = '';
    
    let isValid = true;
    
    const name = document.getElementById('customerName').value.trim();
    if(name.length < 3) {
      document.getElementById('custNameError').textContent = 'Name 3+ characters';
      isValid = false;
    }
    
    const phone = document.getElementById('customerPhone').value.trim();
    const phoneRegex = /^03[0-9]{2}-[0-9]{7}$/;
    if(!phoneRegex.test(phone)) {
      document.getElementById('custPhoneError').textContent = 'Format: 03xx-xxxxxxx';
      isValid = false;
    }
    
    const address = document.getElementById('customerAddress').value.trim();
    if(address.length < 10) {
      document.getElementById('custAddrError').textContent = 'Address too short';
      isValid = false;
    }
    
    const items = Array.from(document.getElementById('orderItems').selectedOptions).map(o => o.value);
    if(items.length === 0) {
      document.getElementById('orderItemsError').textContent = 'Select at least 1 item';
      isValid = false;
    }
    
    if(isValid) {
      // Generate Order ID
      const orderId = 'SGB-' + Math.floor(10000 + Math.random() * 90000);
      
      // Save to localStorage
      const order = {
        id: orderId,
        name: name,
        phone: phone,
        address: address,
        items: items,
        status: 'pending',
        time: new Date().toLocaleString()
      };
      
      localStorage.setItem(orderId, JSON.stringify(order));
      
      document.getElementById('orderSuccess').innerHTML = 
        `✓ Order Placed Successfully!<br><strong>Your Order ID: ${orderId}</strong><br>Save this ID to track your order`;
      orderForm.reset();
    }
  });
}

// ========== TRACK ORDER FUNCTION ==========
function trackOrder() {
  const orderId = document.getElementById('trackInput').value.trim().toUpperCase();
  const resultDiv = document.getElementById('trackResult');
  
  if(orderId === '') {
    alert('Please enter Order ID');
    return;
  }
  
  const orderData = localStorage.getItem(orderId);
  
  if(orderData) {
    const order = JSON.parse(orderData);
    
    // Demo: status change har 10 sec pe
    const timeDiff = Math.floor((Date.now() - new Date(order.time)) / 10000);
    if(timeDiff >= 3) order.status = 'delivered';
    else if(timeDiff >= 2) order.status = 'out';
    else if(timeDiff >= 1) order.status = 'preparing';
    
    const statusText = {
      pending: 'Order Received - Waiting for confirmation',
      preparing: 'Your food is being prepared by our chef',
      out: 'Out for delivery - Rider on the way',
      delivered: 'Delivered successfully! Enjoy your meal'
    };
    
    const statusClass = {
      pending: 'status-pending',
      preparing: 'status-preparing', 
      out: 'status-out',
      delivered: 'status-delivered'
    };
    
    resultDiv.className = statusClass[order.status];
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `
      <strong>Order ID:</strong> ${order.id}<br>
      <strong>Name:</strong> ${order.name}<br>
      <strong>Items:</strong> ${order.items.join(', ')}<br>
      <strong>Status:</strong> ${statusText[order.status]}<br>
      <strong>Order Time:</strong> ${order.time}
    `;
  } else {
    resultDiv.style.display = 'block';
    resultDiv.className = 'status-pending';
    resultDiv.innerHTML = '❌ Order ID not found. Please check and try again.';
  }
}
