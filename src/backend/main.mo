import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Int "mo:core/Int";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // User Profile type as required by the frontend
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public type Product = {
    id : Text;
    name : Text;
    url : Text;
    image : ?Storage.ExternalBlob;
    price : ?Nat;
    tag : ?Text;
    order : Nat;
    clickCount : Nat;
    createdAt : Time.Time;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product1.order, product2.order);
    };

    public func compareByClickCount(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product2.clickCount, product1.clickCount); // Descending order
    };

    public func compareByCreatedAt(product1 : Product, product2 : Product) : Order.Order {
      Int.compare(product2.createdAt, product1.createdAt); // Descending order
    };
  };

  public type Profile = {
    owner : Principal;
    displayName : Text;
    bio : Text;
    slug : Text;
    avatar : ?Storage.ExternalBlob;
    whatsapp : ?Text;
    instagram : ?Text;
    youtube : ?Text;
    totalClicks : Nat;
    products : [Product];
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  // Store profiles mapped by slug and owner
  let profilesBySlug = Map.empty<Text, Profile>();
  let profilesByOwner = Map.empty<Principal, Profile>();
  var nextProductId = 1;

  func getNewProductId() : Text {
    let id = nextProductId;
    nextProductId += 1;
    "prod" # id.toText();
  };

  func createProduct(name : Text, url : Text, image : ?Storage.ExternalBlob, price : ?Nat, tag : ?Text, order : Nat) : Product {
    {
      id = getNewProductId();
      name;
      url;
      image;
      price;
      tag;
      order;
      clickCount = 0;
      createdAt = Time.now();
    };
  };

  public shared ({ caller }) func createProfile(displayName : Text, bio : Text, slug : Text, avatar : ?Storage.ExternalBlob, whatsapp : ?Text, instagram : ?Text, youtube : ?Text) : async () {
    // Only authenticated users can create profiles
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };

    if (profilesBySlug.containsKey(slug)) {
      Runtime.trap("Slug already exists");
    };

    // Check if user already has a profile
    if (profilesByOwner.containsKey(caller)) {
      Runtime.trap("User already has a profile");
    };

    let profile : Profile = {
      owner = caller;
      displayName;
      bio;
      slug;
      avatar;
      whatsapp;
      instagram;
      youtube;
      totalClicks = 0;
      products = [];
      createdAt = Time.now();
      updatedAt = Time.now();
    };

    profilesBySlug.add(slug, profile);
    profilesByOwner.add(caller, profile);
  };

  // Public read - anyone can view storefront
  public query func getProfileBySlug(slug : Text) : async Profile {
    switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func updateProfile(slug : Text, displayName : Text, bio : Text, avatar : ?Storage.ExternalBlob, whatsapp : ?Text, instagram : ?Text, youtube : ?Text) : async () {
    // Only authenticated users can update profiles
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };

    let profile = switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    // Verify ownership
    if (profile.owner != caller) {
      Runtime.trap("Unauthorized: Can only modify your own profile");
    };

    let updatedProfile = {
      profile with
      displayName;
      bio;
      avatar;
      whatsapp;
      instagram;
      youtube;
      updatedAt = Time.now();
    };

    profilesBySlug.add(slug, updatedProfile);
    profilesByOwner.add(caller, updatedProfile);
  };

  public shared ({ caller }) func addProduct(slug : Text, name : Text, url : Text, image : ?Storage.ExternalBlob, price : ?Nat, tag : ?Text) : async () {
    // Only authenticated users can add products
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add products");
    };

    let profile = switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    // Verify ownership
    if (profile.owner != caller) {
      Runtime.trap("Unauthorized: Can only modify your own profile");
    };

    let order = profile.products.size();
    let product = createProduct(name, url, image, price, tag, order);

    let updatedProducts = profile.products.concat([product]);
    let updatedProfile = { profile with products = updatedProducts };
    profilesBySlug.add(slug, updatedProfile);
    profilesByOwner.add(caller, updatedProfile);
  };

  public shared ({ caller }) func updateProduct(slug : Text, productId : Text, name : Text, url : Text, image : ?Storage.ExternalBlob, price : ?Nat, tag : ?Text) : async () {
    // Only authenticated users can update products
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update products");
    };

    let profile = switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    // Verify ownership
    if (profile.owner != caller) {
      Runtime.trap("Unauthorized: Can only modify your own profile");
    };

    let products = profile.products.map(
      func(product) {
        if (product.id == productId) {
          { product with name; url; image; price; tag };
        } else { product };
      }
    );

    let updatedProfile = { profile with products };
    profilesBySlug.add(slug, updatedProfile);
    profilesByOwner.add(caller, updatedProfile);
  };

  public shared ({ caller }) func removeProduct(slug : Text, productId : Text) : async () {
    // Only authenticated users can remove products
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove products");
    };

    let profile = switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    // Verify ownership
    if (profile.owner != caller) {
      Runtime.trap("Unauthorized: Can only modify your own profile");
    };

    let filteredProducts = profile.products.filter(
      func(product) { product.id != productId }
    );
    let updatedProducts = filteredProducts.map(
      func(product) { product }
    );

    let updatedProfile = { profile with products = updatedProducts };
    profilesBySlug.add(slug, updatedProfile);
    profilesByOwner.add(caller, updatedProfile);
  };

  public shared ({ caller }) func reorderProducts(slug : Text, newOrder : [Text]) : async () {
    // Only authenticated users can reorder products
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can reorder products");
    };

    let profile = switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    // Verify ownership
    if (profile.owner != caller) {
      Runtime.trap("Unauthorized: Can only modify your own profile");
    };

    // Convert products array to list for manipulation
    let productsList = List.fromArray<Product>(profile.products);

    // Reorder products based on newOrder
    let reorderedProducts = newOrder.map(
      func(productId) {
        let foundProduct = productsList.find(func(product) { product.id == productId });
        switch (foundProduct) {
          case (null) {
            Runtime.trap("Product not found: " # productId);
          };
          case (?product) { product };
        };
      }
    );

    let updatedProfile = { profile with products = reorderedProducts };
    profilesBySlug.add(slug, updatedProfile);
    profilesByOwner.add(caller, updatedProfile);
  };

  // Public function - anyone including guests can increment clicks
  public shared func incrementProductClick(slug : Text, productId : Text) : async () {
    let profile = switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    let products = profile.products.map(
      func(product) {
        if (product.id == productId) {
          { product with clickCount = product.clickCount + 1 };
        } else { product };
      }
    );

    let updatedProfile = { profile with products };
    profilesBySlug.add(slug, updatedProfile);
    profilesByOwner.add(profile.owner, updatedProfile);
  };

  // Public function - anyone including guests can increment profile clicks
  public shared func incrementProfileClick(slug : Text) : async () {
    let profile = switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    let updatedProfile = { profile with totalClicks = profile.totalClicks + 1 };
    profilesBySlug.add(slug, updatedProfile);
    profilesByOwner.add(updatedProfile.owner, updatedProfile);
  };

  // Public read - anyone can view storefront
  public query func getStorefront(slug : Text) : async {
    displayName : Text;
    bio : Text;
    avatar : ?Storage.ExternalBlob;
    products : [Product];
    social : {
      whatsapp : ?Text;
      instagram : ?Text;
      youtube : ?Text;
    };
  } {
    switch (profilesBySlug.get(slug)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) {
        {
          displayName = profile.displayName;
          bio = profile.bio;
          avatar = profile.avatar;
          products = profile.products;
          social = {
            whatsapp = profile.whatsapp;
            instagram = profile.instagram;
            youtube = profile.youtube;
          };
        };
      };
    };
  };
};
