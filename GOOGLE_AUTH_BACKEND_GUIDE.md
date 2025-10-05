# Backend Implementation Guide for Google OAuth

## Step 1: Install Required NuGet Packages

Add these packages to your .NET project:

```xml
<PackageReference Include="Google.Apis.Auth" Version="1.68.0" />
<PackageReference Include="Microsoft.AspNetCore.Authentication.Google" Version="8.0.0" />
```

## Step 2: Create Google Login DTO

```csharp
// Models/GoogleLoginRequest.cs
public class GoogleLoginRequest
{
    public string Token { get; set; }
}

// Models/GoogleUserInfo.cs
public class GoogleUserInfo
{
    public string Sub { get; set; }
    public string Email { get; set; }
    public string Name { get; set; }
    public string GivenName { get; set; }
    public string FamilyName { get; set; }
    public string Picture { get; set; }
}
```

## Step 3: Add Google Authentication Controller Method

```csharp
// Controllers/AuthController.cs
[HttpPost("google-login")]
public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequest request)
{
    try
    {
        // Verify the Google ID token
        var payload = await GoogleJsonWebSignature.ValidateAsync(request.Token, new GoogleJsonWebSignature.ValidationSettings()
        {
            Audience = new[] { "YOUR_GOOGLE_CLIENT_ID_HERE" }
        });

        // Check if user exists or create new user
        var user = await _userService.GetUserByEmailAsync(payload.Email);
        
        if (user == null)
        {
            // Create new user from Google info
            user = new User
            {
                Email = payload.Email,
                FirstName = payload.GivenName,
                LastName = payload.FamilyName,
                IsActive = true,
                Role = UserRole.User, // Default role
                // Set other required fields
            };
            
            await _userService.CreateUserAsync(user);
        }

        // Generate JWT token for your application
        var token = _jwtService.GenerateToken(user);
        
        return Ok(new AuthResponse
        {
            Token = token,
            User = user
        });
    }
    catch (InvalidJwtException)
    {
        return BadRequest(new { message = "Invalid Google token" });
    }
    catch (Exception ex)
    {
        return StatusCode(500, new { message = "An error occurred during Google authentication" });
    }
}
```

## Step 4: Update appsettings.json

```json
{
  "GoogleAuth": {
    "ClientId": "YOUR_GOOGLE_CLIENT_ID_HERE",
    "ClientSecret": "YOUR_GOOGLE_CLIENT_SECRET_HERE"
  }
}
```

## Step 5: Register Google Authentication in Program.cs/Startup.cs

```csharp
// In Program.cs (or ConfigureServices in Startup.cs)
builder.Services.AddAuthentication()
    .AddGoogle(googleOptions =>
    {
        googleOptions.ClientId = builder.Configuration["GoogleAuth:ClientId"];
        googleOptions.ClientSecret = builder.Configuration["GoogleAuth:ClientSecret"];
    });
```