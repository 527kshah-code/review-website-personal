
// =============================================================
// COMBINED MENU + REVIEWS WEBSITE
// =============================================================

// GET: Retrieve menu AND reviews
function doGet() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // -------------------------
  // GET MENU
  // -------------------------

  const menuSheet = ss.getSheetByName("Menu");
  const menuRows = menuSheet.getDataRange().getValues();

  const menuKeys = menuRows[0];
  let menu = [];

  for (let r = 1; r < menuRows.length; r++) {

    const row = menuRows[r];

    if (row[1] === "") {
      continue;
    }

    let item = {};

    for (let k = 0; k < menuKeys.length; k++) {
      item[menuKeys[k]] = row[k];
    }

    if (item.tags === "") {
      item.tags = [];
    } else {
      item.tags = item.tags.split(", ");
    }

    menu.push(item);
  }

  // -------------------------
  // GET REVIEWS
  // -------------------------

  const reviewSheet = ss.getSheetByName("Reviews");
  const reviewRows = reviewSheet.getDataRange().getDisplayValues();

  let reviews = [];

  for (let r = 1; r < reviewRows.length; r++) {

    if (reviewRows[r][1] === "") {
      continue;
    }

    reviews.push({
      date: reviewRows[r][0],
      name: reviewRows[r][1],
      rating: Number(reviewRows[r][2]),
      comment: reviewRows[r][3]
    });
  }

  reviews.reverse();

  // -------------------------
  // RETURN BOTH
  // -------------------------

  return sendJSON({
    menu: menu,
    reviews: reviews
  });
}


// =============================================================
// POST: Submit a new review
// =============================================================

function doPost(e) {

  const review = JSON.parse(e.postData.contents);

  const rating = Number(review.rating);

  if (!review.name || !review.comment ||
      !Number.isInteger(rating) || rating < 1 || rating > 5) {

    return sendJSON({
      result: "error",
      message: "Name, 1-5 stars, and a comment are required."
    });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const reviewSheet = ss.getSheetByName("Reviews");

  reviewSheet.appendRow([
    new Date(),
    review.name,
    rating,
    review.comment
  ]);

  return sendJSON({ result: "success" });
}


// =============================================================
// JSON HELPER
// =============================================================

function sendJSON(data) {

  const output = ContentService.createTextOutput(
    JSON.stringify(data)
  );

  output.setMimeType(ContentService.MimeType.JSON);

  return output;
}
