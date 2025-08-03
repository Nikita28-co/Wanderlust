const express = require("express");
const router = express.Router({ mergeParams: true }); // Merge to access :id from parent

const Listing = require("../models/listing");
const Review = require("../models/review");

// POST: Create a new review for a listing
router.post("/", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    console.log("Request body:", req.body); // 🪵 log form data

    const newReview = new Review(req.body.review); 
    listing.review.push(newReview);
    
    await newReview.save();  // <-- error likely here
    await listing.save();

    res.redirect(`/listings/${listing._id}`);
  } catch (err) {
    console.error("Review Created!", err); // 🪵 log error
    res.status(400).send("Review Created!");
  }
});


module.exports = router;
