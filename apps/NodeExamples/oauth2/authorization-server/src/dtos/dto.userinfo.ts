// What /userinfo sends. The field names are fixed by OpenID Connect.
export interface UserInfoResponse {
  sub: string; // always: the user id, the same as in the ID token
  name?: string; // only with the `profile` scope
  email?: string; // only with the `email` scope
}
