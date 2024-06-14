set errorlevel=0
@REM set path_home_mysql="C:\Program Files\MySQL\MySQL Server 5.5\"
@REM set path_bin_mysql=%path_home_mysql%bin\
set user_mysql=root
set password_mysql=root123
@REM %path_bin_mysql%mysql -u%user_mysql% -p%password_mysql% 
mysql -u%user_mysql% -p%password_mysql% <tableDefine.sql
@pause