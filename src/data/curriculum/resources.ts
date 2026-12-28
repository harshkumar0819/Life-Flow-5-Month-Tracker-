import { LearningResource } from '../../types/journal';

export const R = {
  // Python
  pyTutorial: { title: 'Official Python Tutorial', url: 'https://docs.python.org/3/tutorial/', kind: 'docs' } as LearningResource,
  pyDataStructures: { title: 'Python Data Structures Docs', url: 'https://docs.python.org/3/tutorial/datastructures.html', kind: 'docs' } as LearningResource,
  pyClasses: { title: 'Python Classes & OOP Docs', url: 'https://docs.python.org/3/tutorial/classes.html', kind: 'docs' } as LearningResource,
  pyErrors: { title: 'Python Errors & Exceptions', url: 'https://docs.python.org/3/tutorial/errors.html', kind: 'docs' } as LearningResource,
  pyPathlib: { title: 'Python pathlib & File I/O', url: 'https://docs.python.org/3/library/pathlib.html', kind: 'docs' } as LearningResource,
  pyJson: { title: 'Python json Module Docs', url: 'https://docs.python.org/3/library/json.html', kind: 'docs' } as LearningResource,
  pyCsv: { title: 'Python csv Module Docs', url: 'https://docs.python.org/3/library/csv.html', kind: 'docs' } as LearningResource,
  pyArgparse: { title: 'Python argparse CLI Guide', url: 'https://docs.python.org/3/howto/argparse.html', kind: 'guide' } as LearningResource,
  pyLogging: { title: 'Python Logging HOWTO', url: 'https://docs.python.org/3/howto/logging.html', kind: 'guide' } as LearningResource,
  pyTyping: { title: 'Python typing Module Docs', url: 'https://docs.python.org/3/library/typing.html', kind: 'docs' } as LearningResource,
  pyDataclasses: { title: 'Python dataclasses Docs', url: 'https://docs.python.org/3/library/dataclasses.html', kind: 'docs' } as LearningResource,
  pyIterators: { title: 'Real Python: Iterators & Generators', url: 'https://realpython.com/introduction-to-python-generators/', kind: 'guide' } as LearningResource,
  pyDecorators: { title: 'Real Python: Python Decorators', url: 'https://realpython.com/primer-on-python-decorators/', kind: 'guide' } as LearningResource,
  pyAsync: { title: 'Python asyncio Official Docs', url: 'https://docs.python.org/3/library/asyncio.html', kind: 'docs' } as LearningResource,
  pep8: { title: 'PEP 8 Style Guide', url: 'https://peps.python.org/pep-0008/', kind: 'docs' } as LearningResource,
  pyContext: { title: 'Python contextlib Docs', url: 'https://docs.python.org/3/library/contextlib.html', kind: 'docs' } as LearningResource,

  // DSA
  neetcode: { title: 'NeetCode Roadmap (Free)', url: 'https://neetcode.io/roadmap', kind: 'practice' } as LearningResource,
  leetcode: { title: 'LeetCode Problemset', url: 'https://leetcode.com/problemset/', kind: 'practice' } as LearningResource,
  bigO: { title: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/', kind: 'guide' } as LearningResource,

  // SQL & PostgreSQL
  pgTutorial: { title: 'PostgreSQL Official Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html', kind: 'docs' } as LearningResource,
  pgIndexes: { title: 'PostgreSQL Indexes Docs', url: 'https://www.postgresql.org/docs/current/indexes.html', kind: 'docs' } as LearningResource,
  pgExplain: { title: 'PostgreSQL EXPLAIN Guide', url: 'https://www.postgresql.org/docs/current/using-explain.html', kind: 'docs' } as LearningResource,
  pgTransactions: { title: 'PostgreSQL Transactions Docs', url: 'https://www.postgresql.org/docs/current/tutorial-transactions.html', kind: 'docs' } as LearningResource,
  sqlBolt: { title: 'SQLBolt Interactive Lessons', url: 'https://sqlbolt.com/', kind: 'practice' } as LearningResource,
  useTheIndex: { title: 'Use The Index, Luke! (Free)', url: 'https://use-the-index-luke.com/', kind: 'guide' } as LearningResource,
  psycopg: { title: 'psycopg 3 Official Docs', url: 'https://www.psycopg.org/psycopg3/docs/', kind: 'docs' } as LearningResource,

  // Git & HTTP / REST
  proGit: { title: 'Pro Git Book (Free)', url: 'https://git-scm.com/book/en/v2', kind: 'guide' } as LearningResource,
  ghDocs: { title: 'GitHub Docs: Pull Requests', url: 'https://docs.github.com/en/pull-requests', kind: 'docs' } as LearningResource,
  mdnHttp: { title: 'MDN: HTTP Overview', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', kind: 'docs' } as LearningResource,
  mdnStatus: { title: 'MDN: HTTP Status Codes', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', kind: 'docs' } as LearningResource,
  restGuide: { title: 'RESTful API Design Guide', url: 'https://restfulapi.net/', kind: 'guide' } as LearningResource,

  // FastAPI, Pydantic, Auth, SQLAlchemy
  fastapiTutorial: { title: 'FastAPI Official Tutorial', url: 'https://fastapi.tiangolo.com/tutorial/', kind: 'docs' } as LearningResource,
  fastapiSecurity: { title: 'FastAPI Security & JWT Docs', url: 'https://fastapi.tiangolo.com/tutorial/security/', kind: 'docs' } as LearningResource,
  fastapiSql: { title: 'FastAPI SQL Databases Guide', url: 'https://fastapi.tiangolo.com/tutorial/sql-databases/', kind: 'docs' } as LearningResource,
  fastapiTesting: { title: 'FastAPI Testing Docs', url: 'https://fastapi.tiangolo.com/tutorial/testing/', kind: 'docs' } as LearningResource,
  pydantic: { title: 'Pydantic v2 Official Docs', url: 'https://docs.pydantic.dev/latest/', kind: 'docs' } as LearningResource,
  sqlalchemy: { title: 'SQLAlchemy 2.0 Tutorial', url: 'https://docs.sqlalchemy.org/en/20/tutorial/', kind: 'docs' } as LearningResource,
  alembic: { title: 'Alembic Migrations Tutorial', url: 'https://alembic.sqlalchemy.org/en/latest/tutorial.html', kind: 'docs' } as LearningResource,
  owaspApi: { title: 'OWASP API Security Top 10', url: 'https://owasp.org/API-Security/', kind: 'guide' } as LearningResource,
  jwtIntro: { title: 'JWT Introduction (jwt.io)', url: 'https://jwt.io/introduction', kind: 'guide' } as LearningResource,
  httpxDocs: { title: 'HTTPX Official Docs', url: 'https://www.python-httpx.org/', kind: 'docs' } as LearningResource,

  // Testing, Docker, Linux, AWS, CI/CD
  pytest: { title: 'Pytest Official Documentation', url: 'https://docs.pytest.org/en/stable/', kind: 'docs' } as LearningResource,
  dockerGetStarted: { title: 'Docker Getting Started', url: 'https://docs.docker.com/get-started/', kind: 'docs' } as LearningResource,
  dockerCompose: { title: 'Docker Compose Docs', url: 'https://docs.docker.com/compose/', kind: 'docs' } as LearningResource,
  linuxJourney: { title: 'Linux Journey (Free)', url: 'https://linuxjourney.com/', kind: 'guide' } as LearningResource,
  awsIam: { title: 'AWS IAM User Guide', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html', kind: 'docs' } as LearningResource,
  awsEc2: { title: 'AWS EC2 User Guide', url: 'https://docs.aws.amazon.com/ec2/', kind: 'docs' } as LearningResource,
  awsS3: { title: 'AWS S3 User Guide', url: 'https://docs.aws.amazon.com/s3/', kind: 'docs' } as LearningResource,
  awsRds: { title: 'AWS RDS User Guide', url: 'https://docs.aws.amazon.com/rds/', kind: 'docs' } as LearningResource,
  ghActions: { title: 'GitHub Actions Docs', url: 'https://docs.github.com/en/actions', kind: 'docs' } as LearningResource,
  nginxDocs: { title: 'Nginx Beginner Guide', url: 'https://nginx.org/en/docs/beginners_guide.html', kind: 'docs' } as LearningResource,

  // GenAI, RAG, System Design, CS Core
  geminiApi: { title: 'Google Gemini API Docs', url: 'https://ai.google.dev/gemini-api/docs', kind: 'docs' } as LearningResource,
  openaiApi: { title: 'OpenAI API Platform Docs', url: 'https://platform.openai.com/docs/overview', kind: 'docs' } as LearningResource,
  pgvector: { title: 'pgvector GitHub & Guide', url: 'https://github.com/pgvector/pgvector', kind: 'docs' } as LearningResource,
  systemDesign: { title: 'System Design Primer (Free)', url: 'https://github.com/donnemartin/system-design-primer', kind: 'guide' } as LearningResource,
  byteByteGo: { title: 'High Scalability / Architecture Notes', url: 'https://github.com/binhnguyennus/awesome-scalability', kind: 'guide' } as LearningResource,
  csDbms: { title: 'CMU / PostgreSQL Internals Guide', url: 'https://www.postgresql.org/docs/current/mvcc.html', kind: 'docs' } as LearningResource,
  csOs: { title: 'OSTEP Free OS Textbook', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', kind: 'guide' } as LearningResource,
  csNet: { title: 'High Performance Browser Networking', url: 'https://hpbn.co/', kind: 'guide' } as LearningResource,
  techInterview: { title: 'Tech Interview Handbook (Free)', url: 'https://www.techinterviewhandbook.org/', kind: 'guide' } as LearningResource,
  starMethod: { title: 'Behavioral Interview Guide', url: 'https://www.techinterviewhandbook.org/behavioral-interview/', kind: 'guide' } as LearningResource,
};
