const mongoose = require("mongoose");
const Review = require("./review");


const listingSchema =new  mongoose.Schema({
   title: {
      type: String,
      required: true,
   },
   description: { type: String, required:true },
   image: {

      filename: String,

      url: {
         type: String,
         default: "https://plus.unsplash.com/premium_photo-1755200308760-d6dcb9a397d2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHw5fHx8ZW58MHx8fHx8",
         set: (v) => v === "" ? "https://plus.unsplash.com/premium_photo-1755200308760-d6dcb9a397d2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHw5fHx8ZW58MHx8fHx8" : v
      }
   },
   price: { type: Number, required: true },
   location: { type: String , required: true},
   country: { type: String, required: true },
   reviews : [
      {
         type: mongoose.Schema.Types.ObjectId,
         ref: "Review"
      }
   ]
});

listingSchema.post("findOneAndDelete", async (listing) => {
   if(listing.reviews.length){
      await Review.deleteMany({
         _id: { $in: listing.reviews }
      })
   }
   });

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing; 