# Multi-stage .NET 11 container for Arawkopotchi (works on Render's free plan).
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src
ENV DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1
# Restore first so Docker can cache the packages.
COPY PixelPet.csproj ./
RUN dotnet restore PixelPet.csproj
COPY . .
# -m:1 and UseSharedCompilation=false keep memory low: the free plan has only 512 MB and a normal build can be killed.
RUN dotnet publish PixelPet.csproj -c Release -o /app/publish --no-restore \
    /p:UseAppHost=false /p:UseSharedCompilation=false -m:1

FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_ENVIRONMENT=Production
# Render tells the app which port to use through the PORT variable (Program.cs reads it); 10000 is only the default.
ENV PORT=10000
EXPOSE 10000
ENTRYPOINT ["dotnet", "PixelPet.dll"]
