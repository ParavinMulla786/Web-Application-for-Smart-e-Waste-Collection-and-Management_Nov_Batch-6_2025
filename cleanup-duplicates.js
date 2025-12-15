// MongoDB cleanup script to remove duplicate verification tokens
// Run this in MongoDB shell or MongoDB Compass

// Connect to your database
use ewaste_db

// Find and remove duplicate users with the same verification token
print("Checking for duplicate verification tokens in users collection...");
db.users.aggregate([
    {
        $match: {
            verificationToken: { $ne: null }
        }
    },
    {
        $group: {
            _id: "$verificationToken",
            count: { $sum: 1 },
            docs: { $push: "$$ROOT" }
        }
    },
    {
        $match: {
            count: { $gt: 1 }
        }
    }
]).forEach(function(doc) {
    print("Found " + doc.count + " users with token: " + doc._id);
    // Keep the first one, delete the rest
    for (var i = 1; i < doc.docs.length; i++) {
        print("Deleting duplicate user: " + doc.docs[i].email);
        db.users.deleteOne({ _id: doc.docs[i]._id });
    }
});

// Clear all verification tokens from users who have already set their password
print("\nClearing verification tokens from active users...");
db.users.updateMany(
    { 
        emailVerified: true,
        password: { $ne: null },
        verificationToken: { $ne: null }
    },
    {
        $set: { 
            verificationToken: null,
            verificationTokenExpiry: null
        }
    }
);

print("\nCleanup completed!");
print("Total users: " + db.users.count());
print("Users with verification tokens: " + db.users.count({ verificationToken: { $ne: null } }));
