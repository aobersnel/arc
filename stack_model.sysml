package ServiceStackModel {
    import ScalarValues::*;

    // 1. pub enum Role
    enum def Role {
        Admin;
        Member;
        Guest;
    }

    // 2. pub struct User (with id > 0 invariant)
    attribute def User {
        attribute id : Integer;
        attribute username : String;
        attribute role : Role;
        
        constraint id_greater_than_zero {
            id > 0
        }
    }

    // 3. pub struct Session (with token length invariant)
    attribute def Session {
        attribute token : String;
        attribute user_id : Integer;
        attribute expires_at : Integer; // Representing i64 timestamp
        
        constraint token_length_32 {
            // SysML v2 expression representing self.token.len() == 32
            Size(token) == 32
        }
    }

    // 4. pub class UserDatabase
    // In SysML v2, a reference type/component (class) is represented by a 'part def'
    part def UserDatabase {
        // Multiplicity [*] represents the array [User]
        attribute users : User[*];
    }

    // 5. relation ArrayList UserDatabase:users owns [User:db]
    // In SysML v2, compositions or custom relational associations are modeled as associations.
    // However, inline composite-aggregation is the most direct representation of clean ownership:
    part def UserDatabaseWithOwner {
        // 'composite' keyword asserts total ownership/lifecycle-binding of user records
        composite attribute users : User[*];
    }

    // 6. pub interface Database
    // SysML v2 supports interface definitions containing actions (functions/methods)
    interface def Database {
        action get_user {
            in id : Integer;
            // Multiplicity [0..1] represents an optional type (User?)
            out user : User[0..1];
        }
        action save_user {
            in user : User;
            out success : Boolean;
        }
    }

    // 7. pub class AuthService
    part def AuthService {
        part db : UserDatabase;
        attribute sessions : Session[*];

        action create_session {
            in user_id : Integer;
            out session : Session[0..1];
        }

        action validate_token {
            in token : String;
            out is_valid : Boolean;
        }
    }

    // 8. pub class APIHandler
    part def APIHandler {
        part auth : AuthService;
        part db : UserDatabase;

        action handle_request {
            in token : String;
            in path : String;
            out response : String;
        }
    }
}
