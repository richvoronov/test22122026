FROM node:24-alpine AS web
WORKDIR /repo/web
COPY web/package.json web/package-lock.json ./
RUN npm ci --ignore-scripts
COPY web/ ./
RUN npm run codegen && npm run build

FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /repo
COPY global.json nuget.config Directory.Build.props Directory.Packages.props .editorconfig ./
COPY src/Expim.Domain/Expim.Domain.csproj src/Expim.Domain/
COPY src/Expim.Application/Expim.Application.csproj src/Expim.Application/
COPY src/Expim.Infrastructure/Expim.Infrastructure.csproj src/Expim.Infrastructure/
COPY src/Expim.Web/Expim.Web.csproj src/Expim.Web/
RUN dotnet restore src/Expim.Web
COPY src/ src/
COPY demo/ demo/
COPY --from=web /repo/src/Expim.Web/wwwroot src/Expim.Web/wwwroot
RUN dotnet publish src/Expim.Web --no-restore -o /out

FROM mcr.microsoft.com/dotnet/aspnet:11.0
WORKDIR /app
COPY --from=build /out .
RUN mkdir /data && chown $APP_UID /data
USER $APP_UID
ENV ConnectionStrings__Expim="Data Source=/data/expim.db" \
    Urls="http://+:8080"
EXPOSE 8080
ENTRYPOINT ["dotnet", "Expim.Web.dll"]
