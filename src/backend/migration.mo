import Map "mo:core/Map";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import Time "mo:core/Time";

module {
  type OldUserProfile = {
    username : Text;
    bio : Text;
    carMake : Text;
    carModel : Text;
    carYear : Nat;
    carMods : Text;
    carPhoto : ?Storage.ExternalBlob;
    totalPoints : Nat;
    lastSeen : Time.Time;
  };

  type NewUserProfile = {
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

  type OldActor = {
    userProfiles : Map.Map<Principal, OldUserProfile>;
  };

  type NewActor = {
    userProfiles : Map.Map<Principal, NewUserProfile>;
  };

  public func run(old : OldActor) : NewActor {
    let newUserProfiles = old.userProfiles.map<Principal, OldUserProfile, NewUserProfile>(
      func(_id, oldProfile) {
        {
          oldProfile with
          battleWins = 0 : Nat;
          battleLosses = 0 : Nat;
        };
      }
    );
    { userProfiles = newUserProfiles };
  };
};
