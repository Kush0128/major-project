const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const expressError = require("../utils/expressError.js");
const Listing = require("../models/listing.js");
const { listingSchema } = require("../schema.js");

// Validation middleware  
const validateListing = (req, res, next) => {
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new expressError(400, errMsg);
    }
    else{
        next();
    }
};

// Index Route

router.get("/", wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
}));

// new listing
router.get("/new", (req, res) => {
    res.render("listings/new.ejs");
});

// show route

router.get("/:id", wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    res.render("listings/show.ejs", { listing });
}));
//Add to databse

router.post("/", validateListing ,async (req, res) => {
    const { title, description, imageUrl, price, location, country } = req.body;

    let newListing = new Listing({
        title,
        description,
        image: { filename: 'listingimage', url: imageUrl },
        price,
        location,
        country
    });

    await newListing.save();
    res.redirect("/listings");
});

//edit rout

router.get("/:id/edit", wrapAsync(async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    res.render("listings/edit.ejs", { listing });
}));
//update
router.put("/:id", wrapAsync(async (req, res) => {
    let { id } = req.params;
    let { title, description, imageUrl, price, location, country } = req.body;

    await Listing.findByIdAndUpdate(id, {
        title,
        description,
        image: { filename: "listingimage", url: imageUrl || "" },
        price,
        location,
        country

    },

    {new: true, runValidators: true}
    );
    
    res.redirect(`/listings/${id}`);
}));

//delete route

router.delete("/:id", wrapAsync(async (req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);

    res.redirect("/listings");
}));

module.exports = router;