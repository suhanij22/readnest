document.addEventListener("DOMContentLoaded", function () {
  // Login popup controls
  const loginPopup = document.getElementById("loginContainer");
  const loginToggle = document.getElementById("loginToggle");
  const closeLogin = document.getElementById("closeLogin");
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");

  if (loginToggle) {
    loginToggle.addEventListener("click", function (e) {
      e.preventDefault();
      if (loginPopup) {
        loginPopup.style.display = "flex";
        loginPopup.setAttribute("aria-hidden", "false");
      }
    });
  }
  if (closeLogin) {
    closeLogin.addEventListener("click", function () {
      loginPopup.style.display = "none";
      loginPopup.setAttribute("aria-hidden", "true");
      loginError.textContent = "";
    });
  }
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();
      if (email === "test@gmail.com" && password === "12345") {
        localStorage.setItem("loggedIn", "true");
        alert("Welcome back to ReadNest 💕");
        loginPopup.style.display = "none";
        loginPopup.setAttribute("aria-hidden", "true");
      } else {
        loginError.textContent = "Invalid email or password.";
      }
    });
  }

  // Book display (on home)
  function renderBooks() {
    const bookListEl = document.getElementById("bookList");
    if (!bookListEl) return;

    const books = JSON.parse(localStorage.getItem("books")) || [];
    bookListEl.innerHTML = "";

    if (books.length === 0) {
      const p = document.createElement("p");
      p.textContent = "No books added yet. Click 'Add Book' to start!";
      p.style.color = "#666";
      bookListEl.appendChild(p);
      return;
    }

    books.forEach((book, index) => {
      const card = document.createElement("div");
      card.className = "book-card";

      // Ensure template matches CSS structure so delete button sits at bottom
      card.innerHTML = `
        <img src="${sanitize(book.cover || 'https://via.placeholder.com/200x300')}" alt="${escapeHTML(book.title)} cover">
        <div class="book-info">
          <h3>${escapeHTML(book.title)}</h3>
          <p><strong>${escapeHTML(book.author)}</strong></p>
          <p>${escapeHTML(book.genre)}</p>
          <p>⭐ ${escapeHTML(book.rating || '')}</p>
        </div>
        <button class="delete-btn" data-index="${index}">Delete</button>
      `;

      // attach delete listener (safer than inline onclick)
      card.querySelector(".delete-btn").addEventListener("click", function () {
        deleteBook(index);
      });

      bookListEl.appendChild(card);
    });
  }

  renderBooks();

  // Add book form handling (on addbook.html)
  const bookForm = document.getElementById("bookForm");
  if (bookForm) {
    bookForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const title = document.getElementById("title").value.trim();
      const author = document.getElementById("author").value.trim();
      const genre = document.getElementById("genre").value.trim();
      const rating = document.getElementById("rating").value.trim();
      const cover = document.getElementById("cover").value.trim();
      const notes = document.getElementById("notes") ? document.getElementById("notes").value.trim() : "";

      let books = JSON.parse(localStorage.getItem("books")) || [];
      books.push({ title, author, genre, rating, cover, notes });
      localStorage.setItem("books", JSON.stringify(books));

      // Redirect back to home to see newly added book
      window.location.href = "index.html";
    });
  }

  // Delete book
  window.deleteBook = function (index) {
    let books = JSON.parse(localStorage.getItem("books")) || [];
    if (!Array.isArray(books)) books = [];
    books.splice(index, 1);
    localStorage.setItem("books", JSON.stringify(books));
    // re-render
    renderBooks();
  };

  // small helpers
  function sanitize(url) {
    // simple check: allow http(s) and data URLs; otherwise use placeholder
    if (!url) return "https://via.placeholder.com/200x300";
    try {
      const u = new URL(url, window.location.href);
      if (u.protocol === "http:" || u.protocol === "https:" || u.protocol === "data:") return url;
    } catch (e) {}
    return "https://via.placeholder.com/200x300";
  }
  function escapeHTML(str) {
    if (!str) return "";
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
});
