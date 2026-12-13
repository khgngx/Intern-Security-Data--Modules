<a id="readme-top"></a>

[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]

<br />
<div align="center">
  <h3 align="center">Data Management Module</h3>

  <p align="center">
    A Node.js, Express 5, and Mongoose 9 REST API module featuring product CRUD, filtering/search/stats, soft delete, and MongoDB transactional orders.
    <br />
    <a href="https://github.com/khgngx/Intern-Security-Data--Modules"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://github.com/khgngx/Intern-Security-Data--Modules/issues/new?labels=bug">Report Bug</a>
    &middot;
    <a href="https://github.com/khgngx/Intern-Security-Data--Modules/issues/new?labels=enhancement">Request Feature</a>
  </p>
</div>

<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
        <li><a href="#project-structure">Project Structure</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#collaborators">Collaborators</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

## About The Project

**Data Management Module** implements a clean Express 5 backend for product inventory and order processing:

* **Product CRUD & Soft Delete:** Create, update, paginate, search, filter, and soft-delete products.
* **Statistics Aggregation:** `/api/products/stats` computes inventory metrics.
* **Transactional Orders:** `POST /api/orders` uses MongoDB replica-set transactions to atomically validate stock and create orders.
* **Validation & Auth:** Request validation via `express-validator` and Bearer token protection on write endpoints.

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

### Built With

* [![Node.js][Node-shield]][Node-url]
* [![Express.js][Express-shield]][Express-url]
* [![MongoDB][MongoDB-shield]][MongoDB-url]
* [![Jest][Jest-shield]][Jest-url]

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

### Project Structure

```txt
src/
  controllers/    orderController.js, productController.js
  middleware/     auth.js, errorHandler.js, validate.js
  models/         Category.js, Order.js, Product.js
  routes/         orderRoutes.js, productRoutes.js
  utils/          AppError.js
  app.js          Express app setup
  config.js       Environment configuration
  server.js       Server entrypoint
tests/
  globalSetup.js, globalTeardown.js, product.test.js
```

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

## Getting Started

### Prerequisites

* Node.js 20+
* MongoDB replica set (Atlas, or local `mongod --replSet`)
* `mongod` available on `PATH` for running tests

### Installation

1. Clone the repository
   ```sh
   git clone https://github.com/khgngx/Intern-Security-Data--Modules.git
   cd Intern-Security-Data--Modules
   ```
2. Install dependencies and configure `.env`
   ```sh
   npm install
   cp .env.example .env   # fill in API_KEY and replica-set MONGODB_URI
   ```
3. Start the server or run tests
   ```sh
   node --env-file=.env src/server.js
   npm test               # spins up a throwaway local mongod replica set
   ```

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

## Usage

### API Endpoints

| Method | Endpoint | Auth |
|---|---|---|
| `POST` | `/api/products` | Bearer |
| `GET` | `/api/products?page&limit&category&status&minPrice&maxPrice&q&sort` | Public |
| `GET` | `/api/products/stats` | Public |
| `GET` | `/api/products/:id` | Public |
| `PATCH` | `/api/products/:id` | Bearer |
| `DELETE` | `/api/products/:id` (soft delete) | Bearer |
| `POST` | `/api/orders` (`{ productId, quantity }`) | Bearer |

* `Bearer` = `Authorization: Bearer <API_KEY>`
* `limit` max `100`
* `sort` ∈ `createdAt|price|name|stock` (prefix `-` for descending)

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

## Roadmap

- [x] Product CRUD, filtering, search, pagination, and stats
- [x] Soft delete & `express-validator` middleware
- [x] Transactional order creation with MongoDB replica sets
- [x] Jest + Supertest integration test suite

See the [open issues](https://github.com/khgngx/Intern-Security-Data--Modules/issues) for a full list of proposed features and known issues.

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

## Contributing

Contributions are welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request


<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

## License

No explicit license file is currently included in this repository. Contact the author for usage permissions.

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

## Contact

Nguyen Van Khang - [@khgngx](https://github.com/khgngx)

Project Link: [https://github.com/khgngx/Intern-Security-Data--Modules](https://github.com/khgngx/Intern-Security-Data--Modules)

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

## Collaborators

<p>
  <a href="https://github.com/khgngx"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/khgngx-dark.png"><img src=".github/assets/khgngx-light.png" width="140" alt="Khang (@khgngx)"></picture></a>&nbsp;&nbsp;&nbsp;<a href="https://antigravity.google/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/anti-dark.png"><img src=".github/assets/anti-light.png" width="140" alt="Anti (Antigravity)"></picture></a>&nbsp;&nbsp;&nbsp;<a href="https://claude.ai/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/claude-dark.png"><img src=".github/assets/claude-light.png" width="140" alt="Claude (Claude Code)"></picture></a>
</p>

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

## Acknowledgments

* [Express.js](https://expressjs.com/)
* [Mongoose](https://mongoosejs.com/)
* [Best-README-Template](https://github.com/othneildrew/Best-README-Template)

<p align="right"><a href="#readme-top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/top-dark.svg"><img src=".github/assets/top-light.svg" width="26" height="26" alt="Back to top"></picture></a></p>

[forks-shield]: https://img.shields.io/github/forks/khgngx/Intern-Security-Data--Modules.svg?style=for-the-badge
[forks-url]: https://github.com/khgngx/Intern-Security-Data--Modules/network/members
[stars-shield]: https://img.shields.io/github/stars/khgngx/Intern-Security-Data--Modules.svg?style=for-the-badge
[stars-url]: https://github.com/khgngx/Intern-Security-Data--Modules/stargazers
[issues-shield]: https://img.shields.io/github/issues/khgngx/Intern-Security-Data--Modules.svg?style=for-the-badge
[issues-url]: https://github.com/khgngx/Intern-Security-Data--Modules/issues
[Node-shield]: https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
[Node-url]: https://nodejs.org/
[Express-shield]: https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white
[Express-url]: https://expressjs.com/
[MongoDB-shield]: https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white
[MongoDB-url]: https://www.mongodb.com/
[Jest-shield]: https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white
[Jest-url]: https://jestjs.io/
