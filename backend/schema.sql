CREATE TABLE IF NOT EXISTS users (
            id                 SERIAL PRIMARY KEY,
            name               VARCHAR(255)  NOT NULL,
            email              VARCHAR(255)  NOT NULL UNIQUE,
            password           VARCHAR(255)  NOT NULL,
            role TEXT CHECK (role IN ('jobseeker','recruiter','admin')) NOT NULL,
            phone              VARCHAR(20),
            location           VARCHAR(255),
            bio                TEXT,
            linkedin           VARCHAR(255),
            portfolio          VARCHAR(255),
            avatar             VARCHAR(255),
            two_factor_enabled SMALLINT   NOT NULL DEFAULT 0,
            created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
CREATE TABLE IF NOT EXISTS jobs (
            id               SERIAL PRIMARY KEY,
            recruiter_id     INT          NOT NULL,
            title            VARCHAR(255) NOT NULL,
            company          VARCHAR(255) NOT NULL,
            location         VARCHAR(255) NOT NULL,
            salary           VARCHAR(100),
            job_type         VARCHAR(50)  NOT NULL DEFAULT 'Full-time',
            category         VARCHAR(100) NOT NULL DEFAULT 'Engineering',
            experience       VARCHAR(50)  NOT NULL DEFAULT '1-3 years',
            work_mode        VARCHAR(50)  NOT NULL DEFAULT 'On-site',
            description      TEXT,
            responsibilities TEXT,
            requirements     TEXT,
            skills           TEXT,
            logo_url         VARCHAR(500),
            is_active        SMALLINT  NOT NULL DEFAULT 1,
            views            INT         NOT NULL DEFAULT 0,
            created_at       TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE CASCADE
        );
CREATE TABLE IF NOT EXISTS applications (
            id              SERIAL PRIMARY KEY,
            job_id          INT          NOT NULL,
            seeker_id       INT          NOT NULL,
            name            VARCHAR(255) NOT NULL,
            email           VARCHAR(255) NOT NULL,
            phone           VARCHAR(20),
            linkedin        VARCHAR(255),
            portfolio       VARCHAR(255),
            experience      TEXT,
            cover_letter    TEXT,
            resume_filename VARCHAR(255),
            resume_path     VARCHAR(500),
            status TEXT CHECK (status IN ('Under Review','Shortlisted','Hired','Rejected'))
                            NOT NULL DEFAULT 'Under Review',
            applied_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (job_id, seeker_id),
            FOREIGN KEY (job_id)    REFERENCES jobs(id)  ON DELETE CASCADE,
            FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE
        );
CREATE TABLE IF NOT EXISTS saved_jobs (
            id       SERIAL PRIMARY KEY,
            user_id  INT       NOT NULL,
            job_id   INT       NOT NULL,
            saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (user_id, job_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (job_id)  REFERENCES jobs(id)  ON DELETE CASCADE
        );
CREATE TABLE IF NOT EXISTS otp_attempts (
            id            SERIAL PRIMARY KEY,
            user_id       INT         NOT NULL,
            email         VARCHAR(255) NOT NULL,
            otp           VARCHAR(10)  NOT NULL,
            expires_at    TIMESTAMP     NOT NULL,
            attempt_count SMALLINT      NOT NULL DEFAULT 0,
            created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
CREATE TABLE IF NOT EXISTS resumes (
    application_id INT PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
    content BYTEA NOT NULL
);
CREATE TABLE IF NOT EXISTS avatars (
    user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    content BYTEA NOT NULL
);
