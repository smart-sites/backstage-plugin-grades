# Grades.com reviews for Backstage

A Backstage plugin that shows a business's Grades.com reviews in your developer portal: the average rating, the
review count, ratings by review site (Google, Facebook and the other sites Grades.com tracks) and the most recent
reviews, on a catalog entity page or on any page you build.

The plugin reads the Grades.com Reviews API through the Backstage proxy, so the secret API key stays in the
backend configuration and never reaches the browser. No extra backend package is needed.

## What it shows

- Average rating with stars, and the total review count
- Ratings by review site, when the business has more than one
- The newest reviews (5 by default, up to 20): stars, reviewer, site, date, text and a link to the review
- A plain message when the key, the plan or the business id is wrong, instead of a blank card

## Requirements

- A Backstage app with the proxy backend (`@backstage/plugin-proxy-backend`, included in new apps)
- A Grades.com API key with the `reviews:read` and `companies:read` scopes, created in
  [my.grades.com > Reviews MCP & API](https://my.grades.com/connect)
- The Grades.com business id (a uuid) of each business you want to show

## Install

From your Backstage root directory:

```sh
yarn --cwd packages/app add backstage-plugin-grades
```

### 1. Configure the proxy (backend)

Add the Grades.com endpoint to `app-config.yaml`. The key is read from an environment variable on the server:

```yaml
proxy:
  endpoints:
    '/grades':
      target: https://app.grades.com/api/v1
      headers:
        Authorization: Bearer ${GRADES_API_KEY}
      allowedMethods: ['GET']
      credentials: require
```

- `credentials: require` lets only signed-in Backstage users through the proxy (the default in the new backend
  system).
- `allowedMethods: ['GET']` keeps the proxy read-only. The plugin never writes anything.
- Set `GRADES_API_KEY` in the backend's environment (or your secret store). Never put the key in frontend config.

To use another proxy path, change the key under `endpoints` and set it for the frontend:

```yaml
grades:
  proxyPath: /my-grades-path
```

### 2. Annotate your entities

Add the business id to each catalog entity that should show reviews:

```yaml
apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: patient-portal
  annotations:
    grades.com/company: 924b265a-d5eb-4c8a-a88b-753a5aaba92a
spec:
  type: website
  owner: team-web
  lifecycle: production
```

The business id is the uuid in the address bar when the business is open in my.grades.com, and the `uuid` of each
business in `GET https://app.grades.com/api/v1/companies`.

### 3a. New frontend system

The plugin is discovered automatically when package discovery is on. Otherwise add it to your app:

```ts
// packages/app/src/App.tsx
import gradesPlugin from 'backstage-plugin-grades/alpha';

export default createApp({
  features: [gradesPlugin],
});
```

The card appears on the overview of every entity with the `grades.com/company` annotation.

### 3b. Legacy frontend system

```tsx
// packages/app/src/components/catalog/EntityPage.tsx
import { EntityGradesCard, isGradesAvailable } from 'backstage-plugin-grades';

const overviewContent = (
  <Grid container spacing={3}>
    {/* ... */}
    <EntitySwitch>
      <EntitySwitch.Case if={isGradesAvailable}>
        <Grid item md={6}>
          <EntityGradesCard />
        </Grid>
      </EntitySwitch.Case>
    </EntitySwitch>
  </Grid>
);
```

To show a business anywhere else (a home page, a team page), use `GradesCard` with the id as a prop:

```tsx
import { GradesCard } from 'backstage-plugin-grades';

<GradesCard companyId="924b265a-d5eb-4c8a-a88b-753a5aaba92a" title="Customer reviews" limit={3} />
```

## Props

| Prop | Card | What it does |
| --- | --- | --- |
| `companyId` | `GradesCard` | The Grades.com business id (uuid). |
| `title` | both | Card title. Default `Reviews`. |
| `limit` | both | How many recent reviews to list, 1 to 20. Default 5. |

## What it calls

Three GET requests per card, all through the proxy:

- `GET /v1/companies/{company}`: the business name
- `GET /v1/companies/{company}/stats`: the average rating, review count and ratings by site
- `GET /v1/companies/{company}/reviews?sort=newest&limit=5`: the newest reviews

See the [Grades.com Reviews API](https://www.grades.com/developers) for details.

## Development

```sh
npm install        # .npmrc sets legacy-peer-deps, as Backstage packages still pin Material UI v4
npm run tsc
npm test
npm run build
```

The tests mock the Grades.com API; nothing calls the real service.

## Links

- [Grades.com](https://www.grades.com): review management for businesses
- [Reviews API](https://www.grades.com/developers)

## License

MIT
