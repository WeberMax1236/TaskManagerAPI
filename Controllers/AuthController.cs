using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using TaskManagerAPI.Models;

namespace TaskManagerAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _configuration;

    // Demo users (in production use a database and hashed passwords)
    private static readonly Dictionary<string, string> DemoUsers = new(StringComparer.OrdinalIgnoreCase)
    {
        ["admin"] = "Admin@123",
        ["test"] = "Test@123"
    };

    public AuthController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpPost("login")]
    public ActionResult<LoginResponse> Login([FromBody] LoginRequest request)
    {
        if (request == null)
            return BadRequest("Request body is required.");

        var username = request.Username?.Trim() ?? "";
        var password = request.Password ?? "";

        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
            return BadRequest("Username and password are required.");

        if (!DemoUsers.TryGetValue(username, out var expectedPassword) ||
            expectedPassword != password)
            return Unauthorized("Invalid username or password.");

        var token = GenerateJwtToken(username);
        var expiresAt = DateTime.UtcNow.AddMinutes(GetJwtExpiryMinutes());

        return Ok(new LoginResponse
        {
            Token = token,
            Username = username,
            ExpiresAt = expiresAt
        });
    }

    private string GenerateJwtToken(string username)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(GetJwtKey()));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiryMinutes = GetJwtExpiryMinutes();

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, username),
            new Claim(JwtRegisteredClaimNames.Sub, username),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: GetJwtIssuer(),
            audience: GetJwtAudience(),
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private string GetJwtKey() =>
        _configuration["JwtSettings:Key"] ?? throw new InvalidOperationException("JwtSettings:Key is not set.");
    private string GetJwtIssuer() => _configuration["JwtSettings:Issuer"] ?? "TaskManagerAPI";
    private string GetJwtAudience() => _configuration["JwtSettings:Audience"] ?? "TaskManagerAPI";
    private int GetJwtExpiryMinutes() => int.TryParse(_configuration["JwtSettings:ExpiryMinutes"], out var m) ? m : 60;
}
