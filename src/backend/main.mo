import Text "mo:core/Text";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

import Migration "migration";

(with migration = Migration.run)
actor {
  // Access control and blob storage - shared & persistent
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  type UserCredentials = {
    username : Text;
    password : Text;
  };

  type ChatMessage = {
    author : Principal;
    authorUsername : Text;
    text : Text;
    timestamp : Time.Time;
  };

  type RaceTime = {
    location : Text;
    time : Float;
  };

  type RaceRecord = {
    times : List.List<RaceTime>;
  };

  type Meetup = {
    id : Nat;
    location : Text;
    time : Time.Time;
    description : Text;
    rsvps : List.List<Principal>;
  };

  type HideEntry = {
    hider : Principal;
    location : Text;
    hint : Text;
    isActive : Bool;
    finders : List.List<Principal>;
  };

  // Race Challenge types
  type RaceType = {
    #drag;
    #drift;
  };

  type ChallengeStatus = {
    #pending;
    #accepted;
    #completed;
    #defaultWin;
  };

  type RaceChallenge = {
    id : Nat;
    challenger : Text;
    opponent : Text;
    raceType : RaceType;
    status : ChallengeStatus;
    winner : ?Text;
    timestamp : Time.Time;
  };

  // Persistent state
  let raceRecords = Map.empty<Principal, RaceRecord>();
  let chatMessages = List.empty<ChatMessage>();
  let meetups = Map.empty<Nat, Meetup>();
  let hideEntries = Map.empty<Principal, HideEntry>();
  let worldState = Map.empty<Text, Text>();
  let messages = List.empty<Text>();

  // Persistent mission completions: principal -> list of completed mission titles
  let missionCompletions = Map.empty<Principal, List.List<Text>>();

  let locations = [
    {
      name = "Burger King 76th & Hosmer";
      address = "7601 S Hosmer St, Tacoma, WA";
      locationType = "central_hub";
    },
    {
      name = "Portland Ave";
      address = "Portland Ave, Tacoma, WA";
      locationType = "drag";
    },
    {
      name = "Pacific Ave";
      address = "Pacific Ave, Tacoma, WA";
      locationType = "drag";
    },
    {
      name = "Spanaway Loop";
      address = "Spanaway Loop Rd, Tacoma, WA";
      locationType = "drift";
    },
    {
      name = "Ruston Way";
      address = "Ruston Way, Tacoma, WA";
      locationType = "meetup";
    },
    {
      name = "South Tacoma Way";
      address = "S Tacoma Way, Tacoma, WA";
      locationType = "drag";
    },
    {
      name = "McKinley Ave";
      address = "McKinley Ave, Tacoma, WA";
      locationType = "drift";
    },
  ];

  // Race Challenge Store (persistent)
  let raceChallenges = Map.empty<Nat, RaceChallenge>();
  var nextChallengeId = 1;

  //
  // User Profiles
  //
  type UserProfile = {
    username : Text;
    bio : Text;
    carMake : Text;
    carModel : Text;
    carYear : Nat;
    carMods : Text;
    carPhoto : ?Storage.ExternalBlob;
    totalPoints : Nat;
    battleWins : Nat;
    battleLosses : Nat;
    lastSeen : Time.Time;
  };

  module UserProfile {
    public func compare(p1 : UserProfile, p2 : UserProfile) : Order.Order {
      Nat.compare(p2.totalPoints, p1.totalPoints);
    };
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper function to find principal by username
  func findPrincipalByUsername(username : Text) : ?Principal {
    for ((principal, profile) in userProfiles.entries()) {
      if (profile.username == username) {
        return ?principal;
      };
    };
    null;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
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
    userProfiles.add(caller, {
      profile with
      totalPoints = switch (userProfiles.get(caller)) {
        case (null) { 0 };
        case (?p) { p.totalPoints };
      };
      battleWins = switch (userProfiles.get(caller)) {
        case (null) { 0 };
        case (?p) { p.battleWins };
      };
      battleLosses = switch (userProfiles.get(caller)) {
        case (null) { 0 };
        case (?p) { p.battleLosses };
      };
      lastSeen = Time.now();
    });
  };

  public query ({ caller }) func getBattleRecord(user : Principal) : async { wins : Nat; losses : Nat } {
    switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User not found") };
      case (?p) { { wins = p.battleWins; losses = p.battleLosses } };
    };
  };

  //
  // Mission Completions (Persistent)
  //
  public shared ({ caller }) func completeMission(title : Text, points : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can complete missions");
    };

    // Check if already completed
    let existing = switch (missionCompletions.get(caller)) {
      case (null) { List.empty<Text>() };
      case (?l) { l };
    };

    let alreadyDone = existing.toArray().find(func(t : Text) : Bool { t == title });
    if (alreadyDone != null) { return }; // idempotent

    existing.add(title);
    missionCompletions.add(caller, existing);

    // Award points to profile
    switch (userProfiles.get(caller)) {
      case (null) {};
      case (?profile) {
        userProfiles.add(caller, {
          profile with
          totalPoints = profile.totalPoints + points;
          lastSeen = Time.now();
        });
      };
    };
  };

  public query ({ caller }) func getCompletedMissions() : async [Text] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view completed missions");
    };
    switch (missionCompletions.get(caller)) {
      case (null) { [] };
      case (?l) { l.toArray() };
    };
  };

  //
  // Meetups
  //
  var nextMeetupId = 1;

  public shared ({ caller }) func createMeetup(location : Text, time : Time.Time, description : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create meetups");
    };
    let newMeetup = {
      id = nextMeetupId;
      location;
      time;
      description;
      rsvps = List.empty<Principal>();
    };
    meetups.add(nextMeetupId, newMeetup);
    nextMeetupId += 1;

    switch (userProfiles.get(caller)) {
      case (?profile) {
        userProfiles.add(caller, { profile with lastSeen = Time.now() });
      };
      case null {};
    };

    newMeetup.id;
  };

  public shared ({ caller }) func rsvpMeetup(meetupId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can RSVP to meetups");
    };

    let meetup = switch (meetups.get(meetupId)) {
      case (null) { Runtime.trap("Meetup not found") };
      case (?m) { m };
    };

    meetup.rsvps.add(caller);
    meetups.add(meetupId, meetup);

    switch (userProfiles.get(caller)) {
      case (?profile) {
        userProfiles.add(caller, { profile with lastSeen = Time.now() });
      };
      case null {};
    };
  };

  public shared ({ caller }) func checkInMeetup(meetupId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can check in to meetups");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    userProfiles.add(caller, {
      profile with
      totalPoints = profile.totalPoints + 50;
      lastSeen = Time.now();
    });
  };

  //
  // Race Events
  //
  public shared ({ caller }) func submitRaceTime(location : Text, time : Float) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit race times");
    };

    let newTime = { location; time };
    let record = switch (raceRecords.get(caller)) {
      case (null) { { times = List.empty<RaceTime>() } };
      case (?r) { r };
    };
    record.times.add(newTime);
    raceRecords.add(caller, record);

    let profile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    userProfiles.add(caller, {
      profile with
      totalPoints = profile.totalPoints + 100;
      lastSeen = Time.now();
    });
  };

  //
  // Hide & Seek
  //
  public shared ({ caller }) func startHide(location : Text, hint : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can start hide & seek");
    };

    let hide = {
      hider = caller;
      location;
      hint;
      isActive = true;
      finders = List.empty<Principal>();
    };
    hideEntries.add(caller, hide);

    switch (userProfiles.get(caller)) {
      case (?profile) {
        userProfiles.add(caller, { profile with lastSeen = Time.now() });
      };
      case null {};
    };
  };

  public shared ({ caller }) func findHider(hider : Principal) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can find hiders");
    };

    let hide = switch (hideEntries.get(hider)) {
      case (null) { Runtime.trap("Hide not found") };
      case (?h) { h };
    };

    if (not hide.isActive) { Runtime.trap("Hide is not active") };

    hide.finders.add(caller);

    let hiderProfile = switch (userProfiles.get(hider)) {
      case (null) { Runtime.trap("Hider profile not found") };
      case (?p) { p };
    };

    let finderProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Finder profile not found") };
      case (?p) { p };
    };

    userProfiles.add(hider, { hiderProfile with totalPoints = hiderProfile.totalPoints + 75; lastSeen = Time.now() });
    userProfiles.add(caller, { finderProfile with totalPoints = finderProfile.totalPoints + 150; lastSeen = Time.now() });
  };

  //
  // Chat
  //
  public shared ({ caller }) func sendChatMessage(text : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can send chat messages");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };

    let msg = {
      author = caller;
      authorUsername = profile.username;
      text;
      timestamp = Time.now();
    };

    chatMessages.add(msg);

    if (chatMessages.size() > 50) {
      ignore chatMessages.removeLast();
    };

    userProfiles.add(caller, { profile with lastSeen = Time.now() });
  };

  public query ({ caller }) func getChatMessages() : async [ChatMessage] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view chat messages");
    };
    chatMessages.toArray();
  };

  //
  // Leaderboard
  //
  public query ({ caller }) func getLeaderboard() : async [UserProfile] {
    userProfiles.values().toArray().sort().sliceToArray(0, Nat.min(20, userProfiles.size()));
  };

  public query ({ caller }) func isOnline(user : Principal) : async Bool {
    let profile = switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?p) { p };
    };
    Time.now() - profile.lastSeen < 5 * 60 * 1000000000;
  };

  public query ({ caller }) func getAllProfiles() : async [UserProfile] {
    userProfiles.values().toArray();
  };

  public shared ({ caller }) func addMessage(message : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add messages");
    };
    messages.add(message);

    switch (userProfiles.get(caller)) {
      case (?profile) {
        userProfiles.add(caller, { profile with lastSeen = Time.now() });
      };
      case null {};
    };
  };

  public query ({ caller }) func getMessages() : async [Text] {
    messages.toArray();
  };

  public query ({ caller }) func getLocations() : async [Text] {
    locations.map(func(l) { l.name });
  };

  //
  // Race Challenges
  //
  public shared ({ caller }) func sendChallenge(opponentUsername : Text, raceType : RaceType) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can send challenges");
    };

    let challengerProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Challenger profile not found") };
      case (?p) { p };
    };
    if (challengerProfile.username == "") { Runtime.trap("Challenger must have a username") };

    switch (userProfiles.values().toArray().find(func(profile) { profile.username == opponentUsername })) {
      case (null) { Runtime.trap("Opponent profile not found") };
      case (_) { () };
    };

    let id = nextChallengeId;
    nextChallengeId += 1;

    let challenge = {
      id;
      challenger = challengerProfile.username;
      opponent = opponentUsername;
      raceType;
      status = #pending : ChallengeStatus;
      winner = null;
      timestamp = Time.now();
    };

    raceChallenges.add(id, challenge);
    id;
  };

  public shared ({ caller }) func acceptChallenge(challengeId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can accept challenges");
    };

    let challenge = switch (raceChallenges.get(challengeId)) {
      case (null) { Runtime.trap("Challenge not found") };
      case (?c) { c };
    };

    let callerProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Caller profile not found") };
      case (?p) { p };
    };

    if (challenge.opponent != callerProfile.username) {
      Runtime.trap("Only the challenged opponent can accept this challenge");
    };

    if (challenge.status != #pending) { Runtime.trap("Challenge is not pending") };

    raceChallenges.add(challengeId, { challenge with status = #accepted });
  };

  public shared ({ caller }) func declareWinner(challengeId : Nat, winnerUsername : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can declare winners");
    };

    let challenge = switch (raceChallenges.get(challengeId)) {
      case (null) { Runtime.trap("Challenge not found") };
      case (?c) { c };
    };

    let callerProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Caller profile not found") };
      case (?p) { p };
    };

    if (challenge.challenger != callerProfile.username and challenge.opponent != callerProfile.username) {
      Runtime.trap("Only participants can declare the winner");
    };

    if (challenge.status != #accepted) { Runtime.trap("Challenge must be accepted before declaring a winner") };
    if (challenge.challenger != winnerUsername and challenge.opponent != winnerUsername) {
      Runtime.trap("Winner must be either the challenger or the opponent");
    };

    let points = switch (challenge.raceType) {
      case (#drag) { 150 };
      case (#drift) { 200 };
    };

    let loserUsername = if (winnerUsername == challenge.challenger) { challenge.opponent } else { challenge.challenger };

    // Find and update winner
    switch (findPrincipalByUsername(winnerUsername)) {
      case (null) { Runtime.trap("Winner profile not found") };
      case (?winnerPrincipal) {
        switch (userProfiles.get(winnerPrincipal)) {
          case (null) { Runtime.trap("Winner profile not found") };
          case (?winnerProfile) {
            userProfiles.add(winnerPrincipal, {
              winnerProfile with
              totalPoints = winnerProfile.totalPoints + points;
              battleWins = winnerProfile.battleWins + 1;
              lastSeen = Time.now();
            });
          };
        };
      };
    };

    // Find and update loser
    switch (findPrincipalByUsername(loserUsername)) {
      case (null) { Runtime.trap("Loser profile not found") };
      case (?loserPrincipal) {
        switch (userProfiles.get(loserPrincipal)) {
          case (null) { Runtime.trap("Loser profile not found") };
          case (?loserProfile) {
            userProfiles.add(loserPrincipal, {
              loserProfile with
              battleLosses = loserProfile.battleLosses + 1;
              lastSeen = Time.now();
            });
          };
        };
      };
    };

    let updatedChallenge = {
      challenge with
      status = #completed;
      winner = ?winnerUsername;
    };
    raceChallenges.add(challengeId, updatedChallenge);
  };

  public shared ({ caller }) func claimDefaultWin(challengeId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can claim default wins");
    };

    let challenge = switch (raceChallenges.get(challengeId)) {
      case (null) { Runtime.trap("Challenge not found") };
      case (?c) { c };
    };

    let callerProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Caller profile not found") };
      case (?p) { p };
    };

    if (challenge.challenger != callerProfile.username) {
      Runtime.trap("Only the challenger can claim a default win");
    };

    if (challenge.status != #accepted) { Runtime.trap("Challenge must be accepted before claiming a default win") };

    // Update challenger (winner)
    switch (findPrincipalByUsername(challenge.challenger)) {
      case (null) { Runtime.trap("Challenger profile not found") };
      case (?challengerPrincipal) {
        switch (userProfiles.get(challengerPrincipal)) {
          case (null) { Runtime.trap("Challenger profile not found") };
          case (?challengerProfile) {
            userProfiles.add(challengerPrincipal, {
              challengerProfile with
              totalPoints = challengerProfile.totalPoints + 75;
              battleWins = challengerProfile.battleWins + 1;
              lastSeen = Time.now();
            });
          };
        };
      };
    };

    // Update opponent (loser)
    switch (findPrincipalByUsername(challenge.opponent)) {
      case (null) { Runtime.trap("Opponent profile not found") };
      case (?opponentPrincipal) {
        switch (userProfiles.get(opponentPrincipal)) {
          case (null) { Runtime.trap("Opponent profile not found") };
          case (?opponentProfile) {
            userProfiles.add(opponentPrincipal, {
              opponentProfile with
              battleLosses = opponentProfile.battleLosses + 1;
              lastSeen = Time.now();
            });
          };
        };
      };
    };

    let updatedChallenge = {
      challenge with
      status = #defaultWin;
      winner = ?challenge.challenger;
    };
    raceChallenges.add(challengeId, updatedChallenge);
  };

  public query ({ caller }) func getMyChallenges() : async [RaceChallenge] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view challenges");
    };

    let callerProfile = switch (userProfiles.get(caller)) {
      case (null) { return [] };
      case (?p) { p };
    };

    raceChallenges.values().toArray().filter(func(c) { c.challenger == callerProfile.username or c.opponent == callerProfile.username });
  };
};
