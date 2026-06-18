const express = require("express");
const app = express();
const port = 8080;

const path = require("path");
const methodOverride = require('method-override');
app.use(methodOverride('_method'));
const ejsMate = require('ejs-mate');

app.engine('ejs', ejsMate);

const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const wrapAsync = require("./utils/wrapAsync.js");
const expressError = require("./utils/expressError.js");
const reviews = require("./routes/review.js");
const listings = require("./routes/listing.js");



const mongoose = require("mongoose");

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wonderlust");
}

main()
    .then(() => {
        console.log("Connection Successful");
    }).catch((err) => {
        console.log(err);
    });

app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));


//----------------------------------------------------------------------------------

app.get("/", wrapAsync(async (req, res) => {
    const listings = await Listing.find({}).limit(3);
    res.render("listings/home.ejs", { listings });
}));

app.use("/listings", listings);
app.use("/listings/:id", reviews);

//----------------------------------------------------------------------------------

// 404 handler (for unknown routes)
app.use((req, res, next) => {
    next(new expressError(404, "Page Not Found"));
});

// Error handling middleware
app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong" } = err;

    // If you have an error template
    res.status(statusCode).render("error.ejs", { err });

    // OR if you don’t want an error page, just send plain text:
    // res.status(statusCode).send(message);
});


//----------------------------------------------------------------------------------

app.listen(port, () => {
    console.log(`You are listining on Port : ${port}`);
});