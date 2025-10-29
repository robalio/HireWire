# Research Report
## Frontend Testing
### Summary of Work
Researching possible ways that I could test that the frontend is properly communicating
 with the API. Learning more detail about how the connection between the Frontend and 
 API work. Learning the most common different types of frontend to api tests. Learning about
 vite and vitest.
### Motivation
I need to develop frontend tests as well as other tests going forward and I'm not sure how to do that. I have no experience testing Frontend.

### Time Spent
-I started by spending 20 minutes diving surface level in to several types of tests.
-I read into jest for 20 minutes.
-In order to run my test, I had to learn how vite actually worked which i watched 20 minutes of.
crash course.
-I watched a Vitest tutorial once I realized thats what we are already using for frontend tests. (15 minutes)
-I watched 60 minutes of various javascript videos.
since they are almost fundamental to writing tests.
(135 minutes total)

### Results
[^1] -> I learned several ways to write tests, and jest was my choice (wrong choice). The most common librares were DOM Testing Library, React Testing Library, Jest, and Cypress.
since it was a very common goto way to test javascript frontends.
[^2] -> I learned the steps of implementing a jest test. Such as the formatting of your tests as: _______.test.js, running tests with npm test, making tests using it() This also talks about the difference between integration tests, unit tests, and end the end tests.
[^3] -> I watched a video talking about async and await, which basically async makes a function return a promise, and await makes a fucntion declared with async wait for a promise.
[^4] -> I was still confused on vite which we've been using to run our frontend, and so I watched a crash course on vite to catch me up.
[^5] -> I watched a video specifically on testing with vitest, which covered the process of importing the methods from the class you are testing, using describe() and it(), as well as render and the basics of expect(). Essentailly, jest and vitest are very similar, vitest is pretty much just a different application for it.
### Sources
<!--list your sources and link them to a footnote with the source url-->
- Frontend testing with React: a guide[^1]
- Test Cases for React JS: A Starter Guide[^2]
- JavaScript ASYNC/AWAIT is easy! [^3]
- Vite Crash Course – Frontend Build Tool[^4]
-React Testing for Beginners with Vitest[^5]
-Vitest tutorial.
-Async/Await Video

[^1]: https://medium.com/@chowjiaying211/frontend-testing-with-react-a-guide-919db652e27c
[^2]: https://daily.dev/blog/test-cases-for-react-js-a-starter-guide
[^3]: https://www.youtube.com/watch?v=9j1dZwFEJ-c
[^4]: https://www.youtube.com/watch?v=do62-z3z6FM
[^5]: https://www.youtube.com/watch?v=SMsZDg-t_mA