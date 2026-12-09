Welcome to our gym platform..
This is under proccessing!!

## Seed demo data

Configure `MONGODB_URI` and a private `DEMO_ACCOUNT_PASSWORD` of at least 12
characters in `.env`, then run `npm run seed` from the `Backend` directory.
The script adds a demo owner, two members, three plans, and sample memberships.
It does not delete existing data and can be run again safely. It only uses the
password when creating demo accounts; it does not change existing accounts.

Demo account emails:

- Owner: `owner.demo@example.com`
- Members: `member1.demo@example.com`, `member2.demo@example.com`

### Protected admin data routes

Set `DEMO_DATA_ROUTE_SECRET` in `.env` to a private random value with at least
32 URL-safe characters. Send that value as the `password` query parameter.
The application redacts it from its request log and never returns it in the
response. Query parameters can still appear in browser history and external
proxy or hosting logs, so only use these routes over HTTPS in a trusted
environment.

- `POST /api/v1/admin/demo-data/seed?password=YOUR_CONFIGURED_SECRET` inserts the same demo dataset
  without deleting existing records.
- `DELETE /api/v1/admin/data?password=YOUR_CONFIGURED_SECRET` permanently deletes all documents from the
  application's `User`, `GymPlan`, and `Membership` collections. It does not
  remove unrelated MongoDB collections. The request JSON must include
  `{"confirmation":"DELETE_ALL_APP_DATA"}`.

The delete operation is destructive and cannot be undone. Example:

```sh
curl -X POST "http://localhost:8000/api/v1/admin/demo-data/seed?password=YOUR_CONFIGURED_SECRET"

curl -X DELETE "http://localhost:8000/api/v1/admin/data?password=YOUR_CONFIGURED_SECRET" \
  -H "Content-Type: application/json" \
  -d "{\"confirmation\":\"DELETE_ALL_APP_DATA\"}"
```