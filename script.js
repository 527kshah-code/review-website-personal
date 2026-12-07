const API = "https://script.google.com/macros/s/AKfycbxO-UC1Pk89J7-JSMvYdnfn2eQ1ISNBIzZH4Swc74F7-X7sHho2e8xxvp3cANtE1UWk/exec";
const statusMessage = document.getElementById('status')
const menuContainer = document.getElementById('menu')
const filterContainer = document.getElementById('filters')

let allItems = []
let allReviews = []


async function loadData() {
  const response = await fetch(API);

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }

  const data = await response.json();

  return data;
}

//Get Categories

function getCategories () {
  console.log('getCats')
  let categories = []

  allItems.forEach(function (item) {
    if (!categories.includes(item.category)) {
      categories.push(item.category)
    }
  })
  return categories
}

// build cards

function makeCard (item) {
  console.log('made card runnin')
  let cardClass = 'card'
  let badge = ''
  let soldText = ''
  let tagsHTML = ''

  if (item.poplar) {
    badge = `<span class="badge">Popular</span>`
  }
  if (item.soldOut) {
    cardClass = 'card is-sold'
    soldText = `<p class="sold">Sold out</p>`
  }

  item.tags.forEach(function (tag) {
    tagsHTML += `<li>${tag}</li>`
  })

  return `  
    <article class="${cardClass}">
      <img src="${item.image}" alt="${item.name}">
      <div class="card-body">
        <h3>${item.name} ${badge}</h3>
        <p>${item.description}</p>
        <ul class="tags">${tagsHTML}</ul>
        <p class="price">$${item.price.toFixed(2)}</p>
        ${soldText}
      </div>
    </article>`
}

// 3. function showMenu(items)
//    One heading per category, then a card for each item:
//    photo, name, description, price, popular badge, tags, sold out.

function showMenu (chosen) {
  let menuHTML = ''

  getCategories().forEach(function (category) {
    if (chosen === 'All' || chosen === category) {
      let cardsHTML = ''

      allItems.forEach(function (item) {
        if (item.category === category) {
          cardsHTML += makeCard(item)
        }
      })
      menuHTML += `<h2>${category}</h2><div class="grid">${cardsHTML}</div>`
    }
  })
  menuContainer.innerHTML = menuHTML
}

// 4. function buildFilters(items)
//    One "All" button, plus one button per category in the data.
//    A click shows only that category's items.

function buildFilters () {
  let buttonsHTML = `<button class="active">All</button>`

  getCategories().forEach(function (category) {
    buttonsHTML += `<button>${category}</button>`
  })

  filterContainer.innerHTML = buttonsHTML
  // Give every button a click listener.
  const buttons = filterContainer.querySelectorAll('button')

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      // Move the "active" style to the clicked button.
      buttons.forEach(function (otherButton) {
        otherButton.classList.remove('active')
      })
      button.classList.add('active')

      // The button's text is the category name.
      showMenu(button.textContent)
    })
  })
}

// =============================================================
// 3.06 Reviews: Maple Street Bakery (STARTER)
// We build this together. Type each step as we go.
// =============================================================

const form = document.getElementById("review-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");
const reviewsBox = document.getElementById("reviews");
const summary = document.getElementById("summary");


// ---------------------------------------------------------------
// Helpers (already done for you)
// ---------------------------------------------------------------

// Anyone can type anything into the form, even HTML tags.
// clean() turns < and > into plain text so tags can't run on our page.
function clean(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// 4 becomes "★★★★☆"
function stars(rating) {
  const count = Math.min(5, Math.max(0, Math.round(rating) || 0));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;   // "success" or "error"
}


function showReviews (reviews) {
  if (reviews.length === 0){
    summary.textContent = "";
    reviewsBox.innerHTML = "<p> No reviews yet, please leave us one!</p>";
    return;
  }

  //Avg Rating

  let total = 0;
  reviews.forEach(function (review){
    total = total + review.rating;
  });
  const average = (total / reviews.length).toFixed(1);
  summary.textContent =average + " out of 5 || " +  "Out of " + reviews.length + " reviews";

  //Review cards

  let html = "";
  reviews.forEach(function (review){
    html+=`
    <article class = "review">
    <h3> ${clean(review.name)} </h3>
    <span class = "stars" aria-label= "${review.rating} of 5 stars">
    ${stars(review.rating)} </span>
    <p> ${clean(review.comment)} </p>
    <p class = "date"> ${clean(review.date)} </p>
    </article>`;
  });
  reviewsBox.innerHTML = html;
}


// ---------------------------------------------------------------
// STEP 3: POST one new review
//   async function sendReview(review)
// ---------------------------------------------------------------

async function sendReview (review) {
  const response = await fetch (API, {
    method: "POST",
    body: JSON.stringify(review)
  });
  if (!response.ok){
    throw new Error("HTTP " + response.status)
  }

  const reply = await response.json();
  
  if(reply.result !== "success"){
    throw new Error(reply.message || "The sheet didn't save the review")
  }
}

// ---------------------------------------------------------------
// STEP 4: the form: check it, send it, then GET the list again
//   async function postReview(event)
// ---------------------------------------------------------------

async function postReview(event){
  event.preventDefault() //stops from refreshing the page

  // THe package were sending
  const review = {
    name: document.getElementById("name").value.trim(),
    rating: document.getElementById("rating").value,
    comment: document.getElementById("comment").value.trim(),
  }
  //if review form is blank
  if (review.name === "" || review.comment === ""){
    showMessage("Add your name and a review first.", "error");
    return
  }
  const rating = Number(review.rating);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    showMessage("Pick a valid star rating!", "error");
    return;
  }

  submitButton.disabled =true;
  showMessage("Posting your review...", "")

try{
  await sendReview(review)
  showMessage("Thanks, " + review.name + "! Your review is posted!", "success")
  form.reset();
  const data = await loadData();
allReviews = data.reviews;
showReviews(allReviews);
}
catch(error){
  console.error(error);
  showMessage("Something went wrong. YOur review didn't post", "error")
}
submitButton.disabled = false;
}


async function startWebsite() {

  statusMessage.textContent = "Loading website...";

  try {

    // GET both menu and reviews
    const data = await loadData();

    // Separate the two arrays
    allItems = data.menu;
    allReviews = data.reviews;

    // Start the menu
    buildFilters();
    showMenu("All");

    // Start the reviews
    showReviews(allReviews);

    statusMessage.textContent = "";

  } catch (error) {

    console.log(error);

    statusMessage.textContent = "Sorry, the website couldn't load.";

    reviewsBox.innerHTML =
      "<p>Sorry, reviews couldn't load.</p>";
  }
}

startWebsite();

form.addEventListener("submit", postReview);