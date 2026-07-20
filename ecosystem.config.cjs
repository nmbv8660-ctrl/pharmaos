module.exports = {
  apps: [{
    name: 'pharmaos',
    script: 'node_modules/.bin/next',
    args: 'dev -p 3000',
    cwd: '/home/z/my-project',
    env: {
      DATABASE_URL: 'postgresql://postgres.okzueodczieadpfzniel:Joai24626%23%23@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres',
      NODE_ENV: 'development'
    },
    autorestart: true,
    max_restarts: 10,
    restart_delay: 3000,
    log_file: '/home/z/my-project/dev.log',
    error_file: '/home/z/my-project/dev-error.log',
    out_file: '/home/z/my-project/dev.log',
    merge_logs: true,
    time: true
  }]
};
